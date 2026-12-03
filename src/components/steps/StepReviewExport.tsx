import React from 'react';
import {
  CheckCircle2,
  Download,
  Printer,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import { ReviewChecklist, SheetMetadata } from '../../types/customizer';

interface StepReviewExportProps {
  metadata: SheetMetadata;
  checklist: ReviewChecklist;
  canUndo: boolean;
  isExporting: boolean;
  exportSuccessMessage: string | null;
  onUpdateMetadata: (patch: Partial<SheetMetadata>) => void;
  onToggleChecklist: (key: keyof ReviewChecklist) => void;
  onUndo: () => void;
  onReset: () => void;
  onExportPng: () => void;
  onPrintPdf: () => void;
}

const CHECKLIST_ITEMS: {
  key: keyof ReviewChecklist;
  label: string;
  hint: string;
}[] = [
  {
    key: 'colorsVerified',
    label: 'Cores do corpo, gola, punhos e detalhes conferidas',
    hint: 'Veja se as cores aplicadas no desenho da camisa estão corretas.',
  },
  {
    key: 'artworkVerified',
    label: 'Posição e tamanho em cm dos logos/textos conferidos',
    hint: 'Confirme se as estampas estão alinhadas na frente, costas ou mangas.',
  },
  {
    key: 'orderInfoVerified',
    label: 'Dados do cliente, número do pedido e malha preenchidos',
    hint: 'Essas informações identificam sua produção na ficha A3.',
  },
];

export const StepReviewExport: React.FC<StepReviewExportProps> = ({
  metadata,
  checklist,
  canUndo,
  isExporting,
  exportSuccessMessage,
  onUpdateMetadata,
  onToggleChecklist,
  onUndo,
  onReset,
  onExportPng,
  onPrintPdf,
}) => {
  const checkedCount = Object.values(checklist).filter(Boolean).length;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-[#5C514B] leading-snug">
        Preencha os dados do pedido, faça a conferência rápida e baixe a Ficha
        Técnica A3 pronta para produção ou aprovação.
      </p>

      {/* Header & Layout Text Synced with Sheet */}
      <div className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-2.5 space-y-2">
        <span className="block text-[10.5px] font-display font-bold uppercase tracking-wider text-[#6D625B]">
          Textos do Cabeçalho e Rodapé
        </span>

        <label className="block">
          <span className="block text-[11px] font-semibold text-[#352B25] mb-0.5">
            Texto Principal (Faixa Vermelha)
          </span>
          <input
            type="text"
            value={metadata.headerTitle}
            onChange={(e) => onUpdateMetadata({ headerTitle: e.target.value })}
            placeholder="INSERIR TEXTO"
            className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs text-[#261F1B] outline-none focus:border-[#C40014]"
          />
        </label>

        <label className="block">
          <span className="block text-[11px] font-semibold text-[#352B25] mb-0.5">
            Subtítulo / Malha (Faixa Clara)
          </span>
          <input
            type="text"
            value={metadata.headerSubtitle}
            onChange={(e) =>
              onUpdateMetadata({ headerSubtitle: e.target.value })
            }
            placeholder="INSERIR TEXTO"
            className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs text-[#261F1B] outline-none focus:border-[#C40014]"
          />
        </label>

        <label className="block">
          <span className="block text-[11px] font-semibold text-[#352B25] mb-0.5">
            Etiqueta do Rodapé
          </span>
          <input
            type="text"
            value={metadata.layoutTitle}
            onChange={(e) => onUpdateMetadata({ layoutTitle: e.target.value })}
            placeholder="LAYOUT 1"
            className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-[#261F1B] outline-none focus:border-[#C40014]"
          />
        </label>
      </div>

      {/* Visual Verification Checklist */}
      <div className="rounded-xl border border-stone-200 bg-white p-2.5 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10.5px] font-display font-bold uppercase tracking-wider text-[#6D625B]">
            Checklist de Conferência
          </span>
          <span className="font-mono-tabular text-[11px] font-bold text-[#352B25]">
            {checkedCount}/3
          </span>
        </div>

        <div className="space-y-1.5">
          {CHECKLIST_ITEMS.map((item) => {
            const checked = checklist[item.key];
            return (
              <label
                key={item.key}
                className={`flex items-start gap-2 p-1.5 rounded-lg border cursor-pointer transition-colors ${
                  checked
                    ? 'border-emerald-300 bg-emerald-50/60'
                    : 'border-stone-200 hover:bg-stone-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleChecklist(item.key)}
                  className="mt-0.5 w-4 h-4 accent-[#0E6B38] rounded cursor-pointer shrink-0"
                />
                <div className="min-w-0">
                  <span className="block text-xs font-semibold text-[#261F1B] leading-snug">
                    {item.label}
                  </span>
                  <span className="block text-[10px] text-[#6D625B] leading-snug mt-0.5">
                    {item.hint}
                  </span>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Undo & Reset Safety Controls */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-[#352B25] whitespace-nowrap transition-colors"
        >
          <Undo2 className="w-3.5 h-3.5" />
          <span>Desfazer</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-[#352B25] whitespace-nowrap transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Resetar Peça</span>
        </button>
      </div>

      {/* Primary Export Actions */}
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={onExportPng}
          disabled={isExporting}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#C40014] hover:bg-[#A60010] active:bg-[#8E000D] text-white text-sm font-bold shadow-sm disabled:opacity-60 whitespace-nowrap transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>
            {isExporting
              ? 'Gerando Ficha A3...'
              : 'Salvar Ficha Técnica (A3)'}
          </span>
        </button>

        <button
          type="button"
          onClick={onPrintPdf}
          className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-[#261F1B] text-xs font-bold whitespace-nowrap transition-colors"
        >
          <Printer className="w-4 h-4 text-[#C40014]" />
          <span>Imprimir / Salvar em PDF (A3 Paisagem)</span>
        </button>

        {exportSuccessMessage && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="truncate">{exportSuccessMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
};
