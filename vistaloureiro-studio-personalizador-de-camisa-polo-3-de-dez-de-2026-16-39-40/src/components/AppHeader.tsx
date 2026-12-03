import React from 'react';
import {
  Download,
  Maximize2,
  Printer,
  RotateCcw,
  Undo2,
  ZoomIn,
} from 'lucide-react';

interface AppHeaderProps {
  zoomMode: 'fit' | '100';
  canUndo: boolean;
  isExporting: boolean;
  onChangeZoom: (mode: 'fit' | '100') => void;
  onUndo: () => void;
  onReset: () => void;
  onExportPng: () => void;
  onPrintPdf: () => void;
  onBackToCatalog?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  zoomMode,
  canUndo,
  isExporting,
  onChangeZoom,
  onUndo,
  onReset,
  onExportPng,
  onPrintPdf,
  onBackToCatalog,
}) => {
  return (
    <header className="no-print min-h-14 sm:h-14 bg-white border-b border-stone-200 px-3 sm:px-5 py-2 sm:py-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-2 gap-y-1.5 sm:gap-3 shrink-0 z-20">
      {/* Left Brand Identity */}
      <div className="order-1 flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onBackToCatalog}
          title="Voltar à tela inicial"
          aria-label="Voltar à tela inicial VistaLoureiro"
          className="h-9 sm:h-10 w-[116px] sm:w-[132px] rounded-md overflow-hidden border border-stone-200/80 bg-[#F7F6F4] shrink-0 hover:border-stone-300 transition-colors"
        >
          <img
            src="/assets/aistudio/background_83241875.png"
            alt="VistaLoureiro"
            className="w-full h-full object-cover object-center scale-[1.18]"
          />
        </button>
        <div className="hidden md:flex flex-col min-w-0">
          <h1 className="font-display text-sm font-bold text-[#261F1B] leading-tight truncate">
            Personalizador de Camisa Polo
          </h1>
          <p className="text-[11px] text-[#6D625B] leading-tight truncate">
            Folha Técnica A3 Horizontal · Monte seu pedido em 3 passos
          </p>
        </div>
      </div>

      {/* Center Zoom Switcher */}
      <div className="order-3 sm:order-2 w-full sm:w-auto flex justify-center border-t border-stone-100 pt-1.5 sm:border-t-0 sm:pt-0 shrink-0">
        <div
          className="flex items-center bg-[#F4F1EC] p-0.5 rounded-lg border border-stone-200/80"
          role="group"
          aria-label="Controle de zoom da folha A3"
        >
          <button
            type="button"
            onClick={() => onChangeZoom('fit')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
              zoomMode === 'fit'
                ? 'bg-white text-[#261F1B] shadow-xs'
                : 'text-[#6D625B] hover:text-[#261F1B]'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Ajustar à tela</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeZoom('100')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
              zoomMode === '100'
                ? 'bg-white text-[#261F1B] shadow-xs'
                : 'text-[#6D625B] hover:text-[#261F1B]'
            }`}
          >
            <ZoomIn className="w-3.5 h-3.5" />
            <span>100%</span>
          </button>
        </div>
      </div>

      {/* Right Quick Safety & Export Actions */}
      <div className="order-2 sm:order-3 flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Desfazer última alteração"
          aria-label="Desfazer última alteração"
          className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-[#352B25] hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap transition-colors"
        >
          <Undo2 className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Desfazer</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          title="Voltar cores e estampas para o padrão inicial"
          aria-label="Resetar Peça"
          className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-[#352B25] hover:bg-stone-50 whitespace-nowrap transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">Resetar Peça</span>
        </button>

        <button
          type="button"
          onClick={onPrintPdf}
          title="Imprimir ou Salvar PDF em A3 Paisagem"
          aria-label="Imprimir ou Salvar PDF"
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-[#352B25] hover:bg-stone-50 whitespace-nowrap transition-colors"
        >
          <Printer className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">Imprimir / PDF</span>
        </button>

        <button
          type="button"
          onClick={onExportPng}
          disabled={isExporting}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 rounded-lg bg-[#C40014] hover:bg-[#A60010] active:bg-[#8E000D] text-white text-xs font-bold shadow-xs disabled:opacity-60 whitespace-nowrap transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="sm:hidden">
            {isExporting ? 'Gerando...' : 'Salvar A3'}
          </span>
          <span className="hidden sm:inline">
            {isExporting ? 'Gerando...' : 'Salvar Ficha (A3)'}
          </span>
        </button>
      </div>
    </header>
  );
};
