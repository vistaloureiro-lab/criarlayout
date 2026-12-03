import { DEFAULT_PART_COLORS, GARMENT_PARTS } from '../data/garmentParts';
import {
  cmToSvgUnits,
  FABRIC_OPTIONS,
  findColorName,
  normalizeHex,
  PLACEMENT_ZONES,
  svgUnitsToCm,
} from '../data/palette';
import {
  ApplicationMethod,
  ArtworkItem,
  CustomizerCoreState,
  CustomizerState,
  GarmentPartId,
  PlacementZoneId,
  ReviewChecklist,
  SheetMetadata,
  SpecificationRow,
  StepId,
} from '../types/customizer';

const MAX_HISTORY = 30;

export function getTodayFormatted(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function createInitialCoreState(today = getTodayFormatted()): CustomizerCoreState {
  return {
    partColors: { ...DEFAULT_PART_COLORS },
    syncBody: true,
    artworks: [],
    metadata: {
      headerTitle: '',
      headerSubtitle: '',
      clientName: '',
      orderNumber: '',
      date: today,
      fabric: FABRIC_OPTIONS[0],
      layoutTitle: 'LAYOUT 1',
    },
  };
}

export function createInitialState(today = getTodayFormatted()): CustomizerState {
  return {
    ...createInitialCoreState(today),
    activeStep: 'colors',
    selectedPartId: 'CORPO_FRENTE',
    selectedArtworkId: null,
    showAlignmentGuides: true,
    checklist: {
      colorsVerified: false,
      artworkVerified: false,
      orderInfoVerified: false,
    },
    history: [],
  };
}

function snapshotCore(state: CustomizerState): CustomizerCoreState {
  return {
    partColors: { ...state.partColors },
    syncBody: state.syncBody,
    artworks: state.artworks.map((a) => ({ ...a })),
    metadata: { ...state.metadata },
  };
}

function pushHistory(state: CustomizerState): CustomizerCoreState[] {
  const next = [...state.history, snapshotCore(state)];
  if (next.length > MAX_HISTORY) {
    return next.slice(next.length - MAX_HISTORY);
  }
  return next;
}

export function createArtworkItem(params: {
  id: string;
  kind: 'image' | 'text';
  label: string;
  zone?: PlacementZoneId;
  src?: string;
  aspectRatio?: number;
  text?: string;
  textColor?: string;
  fontFamily?: ArtworkItem['fontFamily'];
  fontWeight?: ArtworkItem['fontWeight'];
  method?: ApplicationMethod;
}): ArtworkItem {
  const zoneId = params.zone ?? 'peito_esquerdo';
  const zone = PLACEMENT_ZONES[zoneId];
  const aspectRatio = params.aspectRatio && params.aspectRatio > 0 ? params.aspectRatio : 1;
  const width = cmToSvgUnits(zone.defaultWidthCm);
  const height = Math.max(cmToSvgUnits(2), width / aspectRatio);

  return {
    id: params.id,
    kind: params.kind,
    label: params.label,
    src: params.src,
    aspectRatio,
    text: params.text,
    textColor: params.textColor ?? '#1B2A4A',
    fontFamily: params.fontFamily ?? 'Plus Jakarta Sans',
    fontWeight: params.fontWeight ?? '700',
    x: zone.x,
    y: zone.y,
    width,
    height,
    rotation: 0,
    zone: zoneId,
    method: params.method ?? (params.kind === 'text' ? 'Bordado' : 'Bordado'),
  };
}

export function inferNearestZone(x: number, y: number): PlacementZoneId {
  let nearest: PlacementZoneId = 'peito_esquerdo';
  let bestDist = Number.POSITIVE_INFINITY;
  (Object.keys(PLACEMENT_ZONES) as PlacementZoneId[]).forEach((key) => {
    const z = PLACEMENT_ZONES[key];
    const dist = Math.hypot(x - z.x, y - z.y);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = key;
    }
  });
  return nearest;
}

export type CustomizerAction =
  | { type: 'SET_STEP'; step: StepId }
  | { type: 'SELECT_PART'; partId: GarmentPartId; switchToColors?: boolean }
  | { type: 'SET_PART_COLOR'; partId: GarmentPartId; hex: string }
  | { type: 'TOGGLE_SYNC_BODY'; sync: boolean }
  | { type: 'ADD_ARTWORK'; artwork: ArtworkItem }
  | {
      type: 'UPDATE_ARTWORK';
      id: string;
      patch: Partial<ArtworkItem>;
      recordHistory?: boolean;
    }
  | { type: 'SELECT_ARTWORK'; id: string | null }
  | { type: 'MOVE_ARTWORK_TO_ZONE'; id: string; zone: PlacementZoneId }
  | { type: 'REMOVE_ARTWORK'; id: string }
  | { type: 'SET_SHOW_GUIDES'; show: boolean }
  | { type: 'UPDATE_METADATA'; patch: Partial<SheetMetadata> }
  | { type: 'TOGGLE_CHECKLIST'; key: keyof ReviewChecklist }
  | { type: 'UNDO' }
  | { type: 'RESET' };

export function customizerReducer(
  state: CustomizerState,
  action: CustomizerAction
): CustomizerState {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, activeStep: action.step };

    case 'SELECT_PART':
      return {
        ...state,
        selectedPartId: action.partId,
        activeStep: action.switchToColors ? 'colors' : state.activeStep,
      };

    case 'SET_PART_COLOR': {
      const normalized = normalizeHex(action.hex);
      const isMainBodyOrSleeve =
        action.partId === 'CORPO_FRENTE' ||
        action.partId === 'CORPO_COSTAS' ||
        action.partId === 'MANGAS';
      const currentHex = state.partColors[action.partId];

      if (
        normalizeHex(currentHex) === normalized &&
        (!isMainBodyOrSleeve ||
          !state.syncBody ||
          (normalizeHex(state.partColors.CORPO_FRENTE) === normalized &&
            normalizeHex(state.partColors.CORPO_COSTAS) === normalized &&
            normalizeHex(state.partColors.MANGAS) === normalized))
      ) {
        return state;
      }

      const nextColors = { ...state.partColors, [action.partId]: normalized };
      if (isMainBodyOrSleeve && state.syncBody) {
        nextColors.CORPO_FRENTE = normalized;
        nextColors.CORPO_COSTAS = normalized;
        nextColors.MANGAS = normalized;
      }

      return {
        ...state,
        partColors: nextColors,
        history: pushHistory(state),
      };
    }

    case 'TOGGLE_SYNC_BODY': {
      if (action.sync === state.syncBody) return state;
      const nextColors = { ...state.partColors };
      if (action.sync) {
        const masterHex = state.partColors.CORPO_FRENTE;
        nextColors.CORPO_COSTAS = masterHex;
        nextColors.MANGAS = masterHex;
      }
      return {
        ...state,
        syncBody: action.sync,
        partColors: nextColors,
        history: pushHistory(state),
      };
    }

    case 'ADD_ARTWORK':
      return {
        ...state,
        artworks: [...state.artworks, action.artwork],
        selectedArtworkId: action.artwork.id,
        activeStep: 'artwork',
        history: pushHistory(state),
      };

    case 'SELECT_ARTWORK':
      return {
        ...state,
        selectedArtworkId: action.id,
      };

    case 'UPDATE_ARTWORK': {
      const record = action.recordHistory ?? false;
      const nextArtworks = state.artworks.map((item) => {
        if (item.id !== action.id) return item;
        const merged = { ...item, ...action.patch };
        if (action.patch.x !== undefined || action.patch.y !== undefined) {
          merged.zone = action.patch.zone ?? inferNearestZone(merged.x, merged.y);
        }
        return merged;
      });
      return {
        ...state,
        artworks: nextArtworks,
        history: record ? pushHistory(state) : state.history,
      };
    }

    case 'MOVE_ARTWORK_TO_ZONE': {
      const zone = PLACEMENT_ZONES[action.zone];
      return {
        ...state,
        artworks: state.artworks.map((item) => {
          if (item.id !== action.id) return item;
          const clampedWidthCm = Math.min(
            zone.maxWidthCm,
            Math.max(3, svgUnitsToCm(item.width))
          );
          const nextWidth = cmToSvgUnits(clampedWidthCm);
          const nextHeight = nextWidth / item.aspectRatio;
          return {
            ...item,
            x: zone.x,
            y: zone.y,
            width: nextWidth,
            height: nextHeight,
            zone: action.zone,
          };
        }),
        history: pushHistory(state),
      };
    }

    case 'REMOVE_ARTWORK': {
      const nextArtworks = state.artworks.filter((a) => a.id !== action.id);
      return {
        ...state,
        artworks: nextArtworks,
        selectedArtworkId:
          state.selectedArtworkId === action.id
            ? nextArtworks[0]?.id ?? null
            : state.selectedArtworkId,
        history: pushHistory(state),
      };
    }

    case 'SET_SHOW_GUIDES':
      return { ...state, showAlignmentGuides: action.show };

    case 'UPDATE_METADATA':
      return {
        ...state,
        metadata: { ...state.metadata, ...action.patch },
      };

    case 'TOGGLE_CHECKLIST':
      return {
        ...state,
        checklist: {
          ...state.checklist,
          [action.key]: !state.checklist[action.key],
        },
      };

    case 'UNDO': {
      if (state.history.length === 0) return state;
      const previous = state.history[state.history.length - 1];
      return {
        ...state,
        ...previous,
        selectedArtworkId: previous.artworks[0]?.id ?? null,
        history: state.history.slice(0, -1),
      };
    }

    case 'RESET': {
      const fresh = createInitialCoreState(state.metadata.date);
      return {
        ...state,
        ...fresh,
        selectedPartId: 'CORPO_FRENTE',
        selectedArtworkId: null,
        checklist: {
          colorsVerified: false,
          artworkVerified: false,
          orderInfoVerified: false,
        },
        history: pushHistory(state),
      };
    }

    default:
      return state;
  }
}

export function buildSpecificationRows(state: CustomizerCoreState): SpecificationRow[] {
  const { partColors, syncBody } = state;
  const rows: SpecificationRow[] = [];

  const allMainSynced =
    syncBody &&
    normalizeHex(partColors.CORPO_FRENTE) === normalizeHex(partColors.CORPO_COSTAS) &&
    normalizeHex(partColors.CORPO_FRENTE) === normalizeHex(partColors.MANGAS);

  if (allMainSynced) {
    rows.push({
      id: 'CORPO_E_MANGAS',
      partLabel: 'Frente, Costas e Mangas',
      colorName: findColorName(partColors.CORPO_FRENTE),
      hex: normalizeHex(partColors.CORPO_FRENTE),
    });
  } else {
    rows.push({
      id: 'CORPO_FRENTE',
      partLabel: 'Corpo (Frente)',
      colorName: findColorName(partColors.CORPO_FRENTE),
      hex: normalizeHex(partColors.CORPO_FRENTE),
    });
    rows.push({
      id: 'CORPO_COSTAS',
      partLabel: 'Corpo (Costas)',
      colorName: findColorName(partColors.CORPO_COSTAS),
      hex: normalizeHex(partColors.CORPO_COSTAS),
    });
    rows.push({
      id: 'MANGAS',
      partLabel: 'Mangas',
      colorName: findColorName(partColors.MANGAS),
      hex: normalizeHex(partColors.MANGAS),
    });
  }

  for (const part of GARMENT_PARTS) {
    if (
      part.id === 'CORPO_FRENTE' ||
      part.id === 'CORPO_COSTAS' ||
      part.id === 'MANGAS'
    ) {
      continue;
    }
    const hex = normalizeHex(partColors[part.id]);
    rows.push({
      id: part.id,
      partLabel: part.label,
      colorName: findColorName(hex),
      hex,
    });
  }

  return rows;
}

export function formatArtworkSummary(artwork: ArtworkItem): {
  positionLabel: string;
  dimensionsLabel: string;
  descriptionLabel: string;
} {
  const zoneInfo = PLACEMENT_ZONES[artwork.zone];
  const widthCm = svgUnitsToCm(artwork.width);
  const heightCm = svgUnitsToCm(artwork.height);
  const desc =
    artwork.kind === 'text'
      ? `Texto "${artwork.text ?? artwork.label}" (${artwork.method})`
      : `${artwork.label} (${artwork.method})`;

  return {
    positionLabel: zoneInfo ? zoneInfo.label : 'Personalizada',
    dimensionsLabel: `${widthCm.toFixed(1)} × ${heightCm.toFixed(1)} cm`,
    descriptionLabel: desc,
  };
}

export function normalizeDesignerName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

export function formatWelcomeHeading(name: string): string {
  const clean = normalizeDesignerName(name);
  return clean ? `Bem-vindo, ${clean}!` : 'Bem-vindo!';
}

export function formatDesignerCredit(name: string): string {
  const clean = normalizeDesignerName(name);
  return clean ? `Designer: ${clean}` : 'Designer: Visitante';
}

