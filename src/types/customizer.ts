export type GarmentPartId =
  | 'CORPO_FRENTE'
  | 'CORPO_COSTAS'
  | 'MANGAS'
  | 'GOLA'
  | 'FRISO_GOLA'
  | 'PUNHOS'
  | 'FRISOS_MANGA'
  | 'PEITILHO_EXTERNO'
  | 'PEITILHO_INTERNO'
  | 'VIÉS_REFORÇO_GOLA'
  | 'BOTÕES';

export type StepId = 'colors' | 'artwork' | 'review';

export type PlacementZoneId =
  | 'peito_esquerdo'
  | 'peito_direito'
  | 'frente_centro'
  | 'costas_centro'
  | 'costas_nuca'
  | 'manga_direita'
  | 'manga_esquerda';

export type ApplicationMethod = 'Bordado' | 'DTF' | 'Silk Screen' | 'Sublimação';

export interface ColorSwatch {
  id: string;
  name: string;
  hex: string;
  group: 'Neutros' | 'Azuis e Verdes' | 'Quentes e Especiais';
}

export interface GarmentPartDefinition {
  id: GarmentPartId;
  label: string;
  shortLabel: string;
  description: string;
  defaultHex: string;
  order: number;
}

export interface ArtworkItem {
  id: string;
  kind: 'image' | 'text';
  label: string;
  /** Data URL for uploaded image (PNG, JPG, SVG) */
  src?: string;
  /** Natural image aspect ratio (width / height) */
  aspectRatio: number;
  /** Text content when kind === 'text' */
  text?: string;
  textColor?: string;
  fontFamily?: 'Plus Jakarta Sans' | 'DM Sans' | 'Georgia' | 'JetBrains Mono';
  fontWeight?: '600' | '700' | '800';
  /** SVG coordinate center X (within viewBox 210..1475) */
  x: number;
  /** SVG coordinate center Y (within viewBox 185..1010) */
  y: number;
  /** Width in SVG viewBox units */
  width: number;
  /** Height in SVG viewBox units */
  height: number;
  /** Rotation in degrees (-180 to 180) */
  rotation: number;
  zone: PlacementZoneId;
  method: ApplicationMethod;
}

export interface SheetMetadata {
  headerTitle: string;
  headerSubtitle: string;
  clientName: string;
  orderNumber: string;
  date: string;
  fabric: string;
  layoutTitle: string;
}

export interface ReviewChecklist {
  colorsVerified: boolean;
  artworkVerified: boolean;
  orderInfoVerified: boolean;
}

export interface CustomizerCoreState {
  partColors: Record<GarmentPartId, string>;
  syncBody: boolean;
  artworks: ArtworkItem[];
  metadata: SheetMetadata;
}

export interface CustomizerState extends CustomizerCoreState {
  activeStep: StepId;
  selectedPartId: GarmentPartId;
  selectedArtworkId: string | null;
  showAlignmentGuides: boolean;
  checklist: ReviewChecklist;
  history: CustomizerCoreState[];
}

export interface SpecificationRow {
  id: string;
  partLabel: string;
  colorName: string;
  hex: string;
}
