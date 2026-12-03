import React, { useState } from 'react';
import { ArrowRight, Check, Lock, Pencil } from 'lucide-react';
import { formatWelcomeHeading } from '../utils/customizerLogic';

interface WelcomeScreenProps {
  designerName: string;
  onStartPolo: () => void;
  onChangeName: () => void;
}

type CatalogItemId = 'polo';

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  designerName,
  onStartPolo,
  onChangeName,
}) => {
  const [selectedItem, setSelectedItem] = useState<CatalogItemId>('polo');

  const futureSlots = [
    { id: 'slot-2', num: '2', title: 'Em breve' },
    { id: 'slot-3', num: '3', title: 'Em breve' },
    { id: 'slot-4', num: '4', title: 'Em breve' },
  ];

  return (
    <div className="min-h-screen bg-[#EBE7E1] text-[#261F1B] flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-3xl bg-white rounded-2xl border border-stone-200/90 shadow-[0_20px_56px_rgba(38,31,27,0.12)] overflow-hidden">
        {/* Top Crimson Brand Accent Bar */}
        <div className="h-1.5 bg-[#C40014] w-full" />

        <div className="px-6 py-7 sm:px-10 sm:py-9 flex flex-col items-center text-center">
          {/* Company Logo */}
          <div className="h-16 w-48 sm:h-[72px] sm:w-56 rounded-xl overflow-hidden border border-stone-200/80 bg-[#F7F6F4] mb-5 shadow-xs">
            <img
              src="/assets/aistudio/background_83241875.png"
              alt="VistaLoureiro"
              className="w-full h-full object-cover object-center scale-[1.18]"
            />
          </div>

          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#261F1B] tracking-tight">
            {formatWelcomeHeading(designerName)}
          </h1>
          <p className="mt-1 text-base sm:text-lg font-display font-bold text-[#C40014]">
            Preparado(a) pra ser designer?
          </p>
          <p className="mt-2 text-sm text-[#5C514B] max-w-lg leading-relaxed">
            Selecione o modelo desejado no catálogo abaixo e clique em{' '}
            <strong className="text-[#261F1B]">Iniciar Criação</strong> para
            montar sua peça.
          </p>
          <button
            type="button"
            onClick={onChangeName}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#6D625B] hover:text-[#C40014] transition-colors"
          >
            <Pencil className="w-3 h-3" />
            <span>Alterar nome</span>
          </button>

          {/* 4-Quadrant Catalog Grid */}
          <div
            className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-7"
            role="radiogroup"
            aria-label="Catálogo de modelos disponíveis"
          >
            {/* Quadrant 1: 1. POLO */}
            <button
              type="button"
              role="radio"
              aria-checked={selectedItem === 'polo'}
              onClick={() => setSelectedItem('polo')}
              className={`group relative flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                selectedItem === 'polo'
                  ? 'border-[#C40014] bg-[#FFF8F8] shadow-sm'
                  : 'border-stone-200 bg-white hover:border-stone-300'
              }`}
            >
              {/* Clean Polo Silhouette Icon */}
              <div
                className={`w-16 h-16 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  selectedItem === 'polo'
                    ? 'bg-white border border-[#C40014]/25'
                    : 'bg-[#FAF8F5] border border-stone-200'
                }`}
              >
                <svg
                  viewBox="0 0 64 64"
                  className="w-11 h-11"
                  aria-hidden="true"
                >
                  <path
                    d="M22 10 L10 18 L5 31 L14 35 L18 25 L18 54 L46 54 L46 25 L50 35 L59 31 L54 18 L42 10 L36 14 L28 14 Z"
                    fill="#FFFFFF"
                    stroke="#352B25"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M22 10 L28 17 L32 14 L36 17 L42 10 L38 8 L26 8 Z"
                    fill="#C40014"
                    stroke="#352B25"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <rect
                    x="30"
                    y="15"
                    width="4"
                    height="13"
                    rx="1"
                    fill="#1B2A4A"
                  />
                </svg>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-extrabold text-[#261F1B]">
                    1. POLO
                  </span>
                  {selectedItem === 'polo' && (
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#C40014] text-white shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <span className="block text-xs text-[#5C514B] mt-0.5 leading-snug">
                  Camisa Polo com frente, costas, gola, punhos e personalização.
                </span>
              </div>
            </button>

            {/* Quadrants 2–4: Future Catalog Expansion */}
            {futureSlots.map((slot) => (
              <div
                key={slot.id}
                aria-disabled="true"
                className="flex items-center gap-4 p-4 rounded-xl border border-dashed border-stone-300/90 bg-[#FAF9F7] text-left opacity-70 select-none"
              >
                <div className="w-16 h-16 rounded-lg bg-stone-200/60 border border-stone-200 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5 text-stone-400" />
                </div>
                <div className="min-w-0">
                  <span className="block font-display text-sm font-bold text-[#6D625B]">
                    {slot.num}. {slot.title}
                  </span>
                  <span className="block text-xs text-[#8E8782] mt-0.5">
                    Novo modelo disponível em breve no catálogo.
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Primary Start Action */}
          <div className="w-full sm:w-auto mt-7">
            <button
              type="button"
              onClick={onStartPolo}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-[#C40014] hover:bg-[#A60010] active:bg-[#8E000D] text-white font-display text-sm sm:text-base font-bold shadow-sm whitespace-nowrap transition-colors"
            >
              <span>Iniciar Criação</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
