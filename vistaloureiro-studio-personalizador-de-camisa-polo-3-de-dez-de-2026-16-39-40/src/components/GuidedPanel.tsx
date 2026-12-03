import React from 'react';
import { Download, Palette, Stamp } from 'lucide-react';
import {
  ArtworkItem,
  CustomizerState,
  GarmentPartId,
  PlacementZoneId,
  SheetMetadata,
  StepId,
} from '../types/customizer';
import { StepColors } from './steps/StepColors';
import { StepArtwork } from './steps/StepArtwork';
import { StepReviewExport } from './steps/StepReviewExport';
import { formatDesignerCredit } from '../utils/customizerLogic';

interface GuidedPanelProps {
  state: CustomizerState;
  designerName: string;
  isExporting: boolean;
  exportSuccessMessage: string | null;
  onSetStep: (step: StepId) => void;
  onSelectPart: (partId: GarmentPartId) => void;
  onSetPartColor: (partId: GarmentPartId, hex: string) => void;
  onToggleSyncBody: (sync: boolean) => void;
  onAddArtwork: (artwork: ArtworkItem) => void;
  onSelectArtwork: (id: string | null) => void;
  onUpdateArtwork: (
    id: string,
    patch: Partial<ArtworkItem>,
    recordHistory?: boolean
  ) => void;
  onMoveArtworkToZone: (id: string, zone: PlacementZoneId) => void;
  onRemoveArtwork: (id: string) => void;
  onToggleGuides: (show: boolean) => void;
  onUpdateMetadata: (patch: Partial<SheetMetadata>) => void;
  onUndo: () => void;
  onReset: () => void;
  onExportPng: () => void;
  onPrintPdf: () => void;
}

const STEPS: {
  id: StepId;
  num: string;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'colors', num: '1', label: 'Cores', icon: Palette },
  { id: 'artwork', num: '2', label: 'Logos/Texto', icon: Stamp },
  { id: 'review', num: '3', label: 'Salvar', icon: Download },
];

export const GuidedPanel: React.FC<GuidedPanelProps> = ({
  state,
  designerName,
  isExporting,
  exportSuccessMessage,
  onSetStep,
  onSelectPart,
  onSetPartColor,
  onToggleSyncBody,
  onAddArtwork,
  onSelectArtwork,
  onUpdateArtwork,
  onMoveArtworkToZone,
  onRemoveArtwork,
  onToggleGuides,
  onUpdateMetadata,
  onUndo,
  onReset,
  onExportPng,
  onPrintPdf,
}) => {
  return (
    <aside
      aria-label="Painel de Edição Guiado"
      className="no-print w-full lg:w-[30%] lg:min-w-[330px] lg:max-w-[440px] bg-white border-t lg:border-t-0 lg:border-l border-stone-200 flex flex-col shrink-0 lg:h-full overflow-hidden"
    >
      {/* 3 Numbered Guided Step Tabs */}
      <nav
        aria-label="Etapas de personalização"
        className="grid grid-cols-3 border-b border-stone-200 bg-[#FAF8F5] shrink-0"
      >
        {STEPS.map((step) => {
          const active = state.activeStep === step.id;
          const Icon = step.icon;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onSetStep(step.id)}
              aria-current={active ? 'step' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 py-2.5 px-2 text-center transition-colors border-b-2 ${
                active
                  ? 'border-[#C40014] bg-white text-[#C40014]'
                  : 'border-transparent text-[#6D625B] hover:text-[#261F1B] hover:bg-stone-100/60'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-bold font-mono-tabular ${
                    active
                      ? 'bg-[#C40014] text-white'
                      : 'bg-stone-300/80 text-[#352B25]'
                  }`}
                >
                  {step.num}
                </span>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <span className="text-[11px] font-bold whitespace-nowrap">
                {step.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Active Step Header */}
      <div className="px-4 pt-3.5 pb-2 border-b border-stone-100 shrink-0">
        <h2 className="font-display text-sm font-bold text-[#261F1B]">
          {state.activeStep === 'colors' && 'Passo 1: Cores da Peça e Detalhes'}
          {state.activeStep === 'artwork' &&
            'Passo 2: Aplicar Logotipo ou Texto'}
          {state.activeStep === 'review' && 'Passo 3: Salvar Ficha A3'}
        </h2>
      </div>

      {/* Step Body */}
      <div className="flex-1 overflow-y-auto px-4 py-3.5">
        {state.activeStep === 'colors' && (
          <StepColors
            partColors={state.partColors}
            selectedPartId={state.selectedPartId}
            syncBody={state.syncBody}
            onSelectPart={onSelectPart}
            onSetPartColor={onSetPartColor}
            onToggleSyncBody={onToggleSyncBody}
            onNextStep={() => onSetStep('artwork')}
          />
        )}

        {state.activeStep === 'artwork' && (
          <StepArtwork
            artworks={state.artworks}
            selectedArtworkId={state.selectedArtworkId}
            showAlignmentGuides={state.showAlignmentGuides}
            onAddArtwork={onAddArtwork}
            onSelectArtwork={onSelectArtwork}
            onUpdateArtwork={onUpdateArtwork}
            onMoveArtworkToZone={onMoveArtworkToZone}
            onRemoveArtwork={onRemoveArtwork}
            onToggleGuides={onToggleGuides}
            onNextStep={() => onSetStep('review')}
          />
        )}

        {state.activeStep === 'review' && (
          <StepReviewExport
            metadata={state.metadata}
            canUndo={state.history.length > 0}
            isExporting={isExporting}
            exportSuccessMessage={exportSuccessMessage}
            onUpdateMetadata={onUpdateMetadata}
            onUndo={onUndo}
            onReset={onReset}
            onExportPng={onExportPng}
            onPrintPdf={onPrintPdf}
          />
        )}
      </div>

      {/* Bottom-right designer credit in creation screen */}
      <div className="px-4 py-2 border-t border-stone-200/80 bg-[#FAF8F5] flex items-center justify-end shrink-0">
        <p className="text-[11px] font-medium text-[#6D625B] truncate">
          {formatDesignerCredit(designerName)}
        </p>
      </div>
    </aside>
  );
};
