import { useCallback, useReducer, useRef, useState } from 'react';
import { A3SheetPreview } from './components/A3SheetPreview';
import { AppHeader } from './components/AppHeader';
import { GuidedPanel } from './components/GuidedPanel';
import {
  createInitialState,
  customizerReducer,
} from './utils/customizerLogic';
import { exportA3SheetPng } from './utils/exportSheet';
import {
  ArtworkItem,
  GarmentPartId,
  PlacementZoneId,
  ReviewChecklist,
  SheetMetadata,
  StepId,
} from './types/customizer';

export default function App() {
  const [state, dispatch] = useReducer(
    customizerReducer,
    undefined,
    () => createInitialState()
  );
  const [zoomMode, setZoomMode] = useState<'fit' | '100'>('fit');
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccessMessage, setExportSuccessMessage] = useState<string | null>(
    null
  );
  const svgRef = useRef<SVGSVGElement | null>(null);

  const handleSelectPart = useCallback((partId: GarmentPartId) => {
    dispatch({ type: 'SELECT_PART', partId, switchToColors: true });
  }, []);

  const handleSetPartColor = useCallback((partId: GarmentPartId, hex: string) => {
    dispatch({ type: 'SET_PART_COLOR', partId, hex });
  }, []);

  const handleToggleSyncBody = useCallback((sync: boolean) => {
    dispatch({ type: 'TOGGLE_SYNC_BODY', sync });
  }, []);

  const handleAddArtwork = useCallback((artwork: ArtworkItem) => {
    dispatch({ type: 'ADD_ARTWORK', artwork });
  }, []);

  const handleSelectArtwork = useCallback((id: string | null) => {
    dispatch({ type: 'SELECT_ARTWORK', id });
  }, []);

  const handleUpdateArtwork = useCallback(
    (id: string, patch: Partial<ArtworkItem>, recordHistory?: boolean) => {
      dispatch({ type: 'UPDATE_ARTWORK', id, patch, recordHistory });
    },
    []
  );

  const handleMoveArtworkToZone = useCallback(
    (id: string, zone: PlacementZoneId) => {
      dispatch({ type: 'MOVE_ARTWORK_TO_ZONE', id, zone });
    },
    []
  );

  const handleClickZoneGuide = useCallback(
    (zoneId: PlacementZoneId) => {
      const targetId = state.selectedArtworkId ?? state.artworks[0]?.id;
      if (targetId) {
        dispatch({ type: 'MOVE_ARTWORK_TO_ZONE', id: targetId, zone: zoneId });
      }
    },
    [state.selectedArtworkId, state.artworks]
  );

  const handleRemoveArtwork = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_ARTWORK', id });
  }, []);

  const handleUpdateMetadata = useCallback((patch: Partial<SheetMetadata>) => {
    dispatch({ type: 'UPDATE_METADATA', patch });
  }, []);

  const handleToggleChecklist = useCallback((key: keyof ReviewChecklist) => {
    dispatch({ type: 'TOGGLE_CHECKLIST', key });
  }, []);

  const handleSetStep = useCallback((step: StepId) => {
    dispatch({ type: 'SET_STEP', step });
  }, []);

  const handleUndo = useCallback(() => {
    dispatch({ type: 'UNDO' });
  }, []);

  const handleReset = useCallback(() => {
    dispatch({ type: 'RESET' });
    setExportSuccessMessage(null);
  }, []);

  const waitTwoFrames = () =>
    new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });

  const handleExportPng = useCallback(async () => {
    if (!svgRef.current || isExporting) return;
    setIsExporting(true);
    setExportSuccessMessage(null);
    try {
      await waitTwoFrames();
      const filename = await exportA3SheetPng(state, svgRef.current);
      setExportSuccessMessage(`Ficha A3 salva: ${filename}`);
    } catch {
      setExportSuccessMessage(
        'Não foi possível gerar a imagem PNG. Tente usar Imprimir / PDF.'
      );
    } finally {
      setIsExporting(false);
    }
  }, [state, isExporting]);

  const handlePrintPdf = useCallback(async () => {
    setIsExporting(true);
    await waitTwoFrames();
    window.print();
    setIsExporting(false);
  }, []);

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#EBE7E1] text-[#261F1B] lg:overflow-hidden">
      <AppHeader
        zoomMode={zoomMode}
        canUndo={state.history.length > 0}
        isExporting={isExporting}
        onChangeZoom={setZoomMode}
        onUndo={handleUndo}
        onReset={handleReset}
        onExportPng={handleExportPng}
        onPrintPdf={handlePrintPdf}
      />

      {/* Main 70% A3 Viewing Stage + 30% External Guided Editing Panel */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <A3SheetPreview
          state={state}
          zoomMode={zoomMode}
          svgRef={svgRef}
          isExporting={isExporting}
          onSelectPart={handleSelectPart}
          onSelectArtwork={handleSelectArtwork}
          onUpdateArtwork={handleUpdateArtwork}
          onClickZoneGuide={handleClickZoneGuide}
          onUpdateMetadata={handleUpdateMetadata}
        />

        <GuidedPanel
          state={state}
          isExporting={isExporting}
          exportSuccessMessage={exportSuccessMessage}
          onSetStep={handleSetStep}
          onSelectPart={handleSelectPart}
          onSetPartColor={handleSetPartColor}
          onToggleSyncBody={handleToggleSyncBody}
          onAddArtwork={handleAddArtwork}
          onSelectArtwork={handleSelectArtwork}
          onUpdateArtwork={handleUpdateArtwork}
          onMoveArtworkToZone={handleMoveArtworkToZone}
          onRemoveArtwork={handleRemoveArtwork}
          onToggleGuides={(show) => dispatch({ type: 'SET_SHOW_GUIDES', show })}
          onUpdateMetadata={handleUpdateMetadata}
          onToggleChecklist={handleToggleChecklist}
          onUndo={handleUndo}
          onReset={handleReset}
          onExportPng={handleExportPng}
          onPrintPdf={handlePrintPdf}
        />
      </div>
    </div>
  );
}
