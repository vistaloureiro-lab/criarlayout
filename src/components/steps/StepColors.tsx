import React from 'react';
import { ArrowRight, Check, Link2, Palette } from 'lucide-react';
import { GARMENT_PARTS } from '../../data/garmentParts';
import {
  findColorName,
  getContrastTextColor,
  normalizeHex,
  TEXTILE_PALETTE,
} from '../../data/palette';
import { GarmentPartId } from '../../types/customizer';

interface StepColorsProps {
  partColors: Record<GarmentPartId, string>;
  selectedPartId: GarmentPartId;
  syncBody: boolean;
  onSelectPart: (partId: GarmentPartId) => void;
  onSetPartColor: (partId: GarmentPartId, hex: string) => void;
  onToggleSyncBody: (sync: boolean) => void;
  onNextStep: () => void;
}

const PALETTE_GROUPS = ['Neutros', 'Azuis e Verdes', 'Quentes e Especiais'] as const;

export const StepColors: React.FC<StepColorsProps> = ({
  partColors,
  selectedPartId,
  syncBody,
  onSelectPart,
  onSetPartColor,
  onToggleSyncBody,
  onNextStep,
}) => {
  const activePart =
    GARMENT_PARTS.find((p) => p.id === selectedPartId) ?? GARMENT_PARTS[0];
  const activeHex = normalizeHex(partColors[activePart.id]);
  const activeColorName = findColorName(activeHex);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs text-[#5C514B] leading-relaxed">
        Clique em uma parte da lista abaixo ou{' '}
        <strong className="text-[#261F1B]">diretamente sobre o desenho da camisa</strong>{' '}
        para alterar sua cor.
      </p>

      {/* Sync Front & Back Toggle */}
      <label className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-[#F7F5F2] border border-stone-200/90 cursor-pointer hover:bg-[#F2EFEA] transition-colors">
        <div className="flex items-center gap-2 min-w-0">
          <Link2 className="w-4 h-4 text-[#C40014] shrink-0" />
          <div className="min-w-0">
            <span className="block text-xs font-semibold text-[#261F1B]">
              Sincronizar Frente e Costas
            </span>
            <span className="block text-[11px] text-[#6D625B]">
              Mantém o corpo da camisa com a mesma cor
            </span>
          </div>
        </div>
        <input
          type="checkbox"
          checked={syncBody}
          onChange={(e) => onToggleSyncBody(e.target.checked)}
          className="w-4 h-4 accent-[#C40014] rounded cursor-pointer shrink-0"
        />
      </label>

      {/* Part Selector Grid */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-display font-bold uppercase tracking-wider text-[#6D625B]">
            Partes da Peça ({GARMENT_PARTS.length})
          </span>
          <span className="text-[11px] font-semibold text-[#C40014]">
            {activePart.shortLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-1.5 max-h-[235px] overflow-y-auto pr-1">
          {GARMENT_PARTS.map((part) => {
            const hex = normalizeHex(partColors[part.id]);
            const isSelected = part.id === selectedPartId;
            const disabledBySync = syncBody && part.id === 'CORPO_COSTAS';

            return (
              <button
                key={part.id}
                type="button"
                onClick={() => onSelectPart(part.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg border text-left transition-all ${
                  isSelected
                    ? 'border-[#C40014] bg-[#FFF5F5] shadow-xs'
                    : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50/70'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-5 h-5 rounded-md border border-stone-300 shrink-0 shadow-inner"
                    style={{ backgroundColor: hex }}
                  />
                  <div className="min-w-0">
                    <span className="block text-xs font-semibold text-[#261F1B] truncate">
                      {part.label}
                    </span>
                    <span className="block text-[10.5px] text-[#6D625B] truncate">
                      {disabledBySync
                        ? 'Sincronizado com Frente'
                        : findColorName(hex)}
                    </span>
                  </div>
                </div>
                {isSelected && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C40014] shrink-0">
                    Editando
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Part Active Color Card + Textile Palette */}
      <div className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-3">
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-stone-200">
          <div className="min-w-0">
            <span className="block text-[10.5px] font-bold uppercase tracking-wider text-[#6D625B]">
              Cor de: {activePart.label}
            </span>
            <span className="block text-xs font-bold text-[#261F1B] truncate">
              {activeColorName}
            </span>
          </div>
          <label
            title="Escolher cor personalizada"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-[11px] font-semibold text-[#352B25] cursor-pointer shrink-0 transition-colors"
          >
            <Palette className="w-3.5 h-3.5 text-[#C40014]" />
            <span>Outra cor</span>
            <input
              type="color"
              value={activeHex}
              onChange={(e) => onSetPartColor(activePart.id, e.target.value)}
              aria-label={`Cor personalizada para ${activePart.label}`}
              className="sr-only"
            />
          </label>
        </div>

        <div className="space-y-3">
          {PALETTE_GROUPS.map((group) => {
            const swatches = TEXTILE_PALETTE.filter((s) => s.group === group);
            return (
              <div key={group}>
                <span className="block text-[10.5px] font-semibold text-[#6D625B] mb-1.5">
                  {group}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {swatches.map((swatch) => {
                    const selected = normalizeHex(swatch.hex) === activeHex;
                    const checkColor = getContrastTextColor(swatch.hex);
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => onSetPartColor(activePart.id, swatch.hex)}
                        title={swatch.name}
                        aria-label={`${swatch.name} para ${activePart.label}`}
                        className={`relative w-8 h-8 rounded-lg border transition-transform hover:scale-105 flex items-center justify-center ${
                          selected
                            ? 'ring-2 ring-[#C40014] ring-offset-1 border-[#C40014]'
                            : 'border-stone-300'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      >
                        {selected && (
                          <Check
                            className="w-4 h-4"
                            style={{ color: checkColor }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={onNextStep}
        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#352B25] hover:bg-[#261F1B] text-white text-xs font-bold whitespace-nowrap transition-colors"
      >
        <span>Passo 2: Aplicar Logotipo ou Texto</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};
