import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ArtworkItem,
  CustomizerState,
  GarmentPartId,
  PlacementZoneId,
  SheetMetadata,
} from '../types/customizer';
import { PoloSvg } from './PoloSvg';

export const A3_BASE_WIDTH = 1120;
export const A3_BASE_HEIGHT = 792; // 1120 / (420 / 297) = 792 exact A3 landscape ratio

interface A3SheetPreviewProps {
  state: CustomizerState;
  zoomMode: 'fit' | '100';
  svgRef: React.RefObject<SVGSVGElement | null>;
  isExporting?: boolean;
  onSelectPart: (partId: GarmentPartId) => void;
  onSelectArtwork: (id: string | null) => void;
  onUpdateArtwork: (
    id: string,
    patch: Partial<ArtworkItem>,
    recordHistory?: boolean
  ) => void;
  onClickZoneGuide: (zoneId: PlacementZoneId) => void;
  onUpdateMetadata: (patch: Partial<SheetMetadata>) => void;
}

export const A3SheetPreview: React.FC<A3SheetPreviewProps> = ({
  state,
  zoomMode,
  svgRef,
  isExporting = false,
  onSelectPart,
  onSelectArtwork,
  onUpdateArtwork,
  onClickZoneGuide,
  onUpdateMetadata,
}) => {
  const headerGradId = useId();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [fitScale, setFitScale] = useState(0.72);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateScale = () => {
      const rect = el.getBoundingClientRect();
      const padX = rect.width < 640 ? 20 : 48;
      const padY = rect.width < 640 ? 20 : 40;
      const availW = Math.max(240, rect.width - padX);
      const availH = Math.max(180, rect.height - padY);
      const next = Math.min(availW / A3_BASE_WIDTH, availH / A3_BASE_HEIGHT, 1.05);
      setFitScale(Math.max(0.24, next));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    window.addEventListener('resize', updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  const scale = zoomMode === '100' ? 1 : fitScale;

  return (
    <div
      ref={stageRef}
      className={`print-stage relative flex-1 overflow-auto bg-[#EBE7E1] flex ${
        zoomMode === '100'
          ? 'items-start justify-start p-6 lg:p-10'
          : 'items-center justify-center p-3 sm:p-6'
      }`}
    >
      {/* Scaled wrapper keeps scroll geometry accurate */}
      <div
        className="shrink-0 transition-[width,height] duration-150 ease-out"
        style={{
          width: `${Math.round(A3_BASE_WIDTH * scale)}px`,
          height: `${Math.round(A3_BASE_HEIGHT * scale)}px`,
        }}
      >
        {/* Exact A3 Landscape Sheet (420mm x 297mm = 1120 x 792 base units) */}
        <div
          id="a3-sheet-root"
          className="a3-sheet-container relative bg-white text-[#261F1B] shadow-[0_18px_48px_rgba(38,31,27,0.16)] border border-stone-300/70 origin-top-left flex flex-col justify-between overflow-hidden"
          style={{
            width: `${A3_BASE_WIDTH}px`,
            height: `${A3_BASE_HEIGHT}px`,
            transform: `scale(${scale})`,
          }}
        >
          {/* Fixed A3 Studio Background */}
          <img
            src="/assets/aistudio/PLANO-DE-FUNDO_b7571d16.png"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none z-0"
          />

          {/* SVG Header from user specification (exact viewBox 0 0 1683.78 1190.55 mapped to 1120x792) */}
          <svg
            viewBox="0 0 1683.78 1190.55"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none select-none z-10"
          >
            <defs>
              <linearGradient
                id={headerGradId}
                x1="841.92"
                y1="145.16"
                x2="841.92"
                y2="73.08"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0" stopColor="#bc0020" />
                <stop offset="0.53" stopColor="#bc0020" />
                <stop offset="1" stopColor="#c90518" />
              </linearGradient>
            </defs>
            <path
              fill={`url(#${headerGradId})`}
              d="M246.44,73.08h1190.96c14.55,0,26.36,11.81,26.36,26.36v45.73H220.08v-45.73c0-14.55,11.81-26.36,26.36-26.36Z"
            />
            <path
              fill="#f7f7f7"
              d="M220.08,145.19h828.86v4.12c0,22.69-18.42,41.1-41.1,41.1H220.08v-45.22h0Z"
            />
          </svg>

          {/* Editable text inputs aligned directly over the SVG text baselines */}
          <header className="relative z-20 h-[128px] shrink-0 pointer-events-none">
            <input
              type="text"
              value={state.metadata.headerTitle}
              onChange={(e) =>
                onUpdateMetadata({ headerTitle: e.target.value })
              }
              placeholder="INSERIR TEXTO"
              aria-label="Texto principal do cabeçalho"
              style={{ fontFamily: "'Ubuntu', sans-serif" }}
              className="pointer-events-auto absolute left-[165px] top-[51px] w-[792px] h-[42px] bg-transparent hover:bg-white/10 focus:bg-white/15 rounded px-1 -ml-1 text-[25.77px] font-bold leading-none text-white placeholder:text-white outline-none transition-colors"
            />
            <input
              type="text"
              value={state.metadata.headerSubtitle}
              onChange={(e) =>
                onUpdateMetadata({ headerSubtitle: e.target.value })
              }
              placeholder="INSERIR TEXTO"
              aria-label="Subtítulo do cabeçalho"
              style={{ fontFamily: "'Ubuntu', sans-serif" }}
              className="pointer-events-auto absolute left-[165px] top-[97px] w-[516px] h-[29px] bg-transparent hover:bg-black/5 focus:bg-white/80 rounded px-1 -ml-1 text-[17.38px] font-medium leading-none text-[#515151] placeholder:text-[#515151] outline-none transition-colors"
            />
          </header>

          {/* Central Drawing Area: Large Proportional Front & Back Polo Vector SVG */}
          <main className="relative z-10 flex-1 flex flex-col items-center justify-start pt-[6px] min-h-0">
            <div className="w-[820px] h-[534px] flex items-center justify-center">
              <PoloSvg
                svgRef={svgRef}
                partColors={state.partColors}
                artworks={state.artworks}
                activeStep={state.activeStep}
                selectedPartId={state.selectedPartId}
                selectedArtworkId={state.selectedArtworkId}
                showAlignmentGuides={state.showAlignmentGuides}
                isExportMode={isExporting}
                onSelectPart={onSelectPart}
                onSelectArtwork={onSelectArtwork}
                onUpdateArtwork={onUpdateArtwork}
                onClickZoneGuide={onClickZoneGuide}
                className="w-full h-full"
              />
            </div>

            {/* Subtle floor shadows + Front/Back captions resting on white studio floor */}
            <div className="w-[820px] grid grid-cols-2 -mt-[2px] pointer-events-none">
              <div className="flex flex-col items-center">
                <div
                  className="w-72 h-3.5 rounded-full opacity-35"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(38,31,27,0.55) 0%, rgba(38,31,27,0) 72%)',
                  }}
                />
                <span className="mt-0.5 text-[10px] font-display font-bold tracking-[0.14em] uppercase text-[#786F6A]">
                  FRENTE
                </span>
              </div>
              <div className="flex flex-col items-center">
                <div
                  className="w-72 h-3.5 rounded-full opacity-35"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(38,31,27,0.55) 0%, rgba(38,31,27,0) 72%)',
                  }}
                />
                <span className="mt-0.5 text-[10px] font-display font-bold tracking-[0.14em] uppercase text-[#786F6A]">
                  COSTAS
                </span>
              </div>
            </div>
          </main>

          {/* Reference Footer aligned with PLANO-DE-FUNDO bottom strip & RL camisas mark */}
          <footer className="absolute inset-x-0 bottom-0 h-[70px] z-10 pointer-events-none">
            {/* Upper floor row: Red LAYOUT 1 tab flush left + WhatsApp / Instagram centered */}
            <div className="absolute left-0 right-0 bottom-[31px] h-[36px] flex items-end">
              <div className="bg-[#C40014] text-white rounded-tr-[14px] px-6 h-[34px] flex items-center font-display font-extrabold text-[15px] tracking-wide uppercase shrink-0">
                {state.metadata.layoutTitle}
              </div>

              <div className="flex-1 pr-[220px] flex items-center justify-center gap-6 pb-[7px] text-[12px] font-semibold text-[#6F6965]">
                <span className="flex items-center gap-1.5">
                  <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-full bg-[#9B9591] text-white text-[9.5px] font-bold">
                    W
                  </span>
                  <span className="font-mono-tabular">(84) 99963-0358</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-full bg-[#9B9591] text-white text-[9.5px] font-bold">
                    @
                  </span>
                  <span>vistarlcamisas</span>
                </span>
              </div>
            </div>

            {/* Bottom gray strip legal notice */}
            <div className="absolute left-0 right-[228px] bottom-0 h-[31px] flex items-center justify-center text-center px-6">
              <p className="text-[8.5px] leading-[1.2] text-[#837C77]">
                Este layout e suas especificações são de propriedade exclusiva. Proibida a reprodução total ou parcial.
                <br />© Todos os direitos reservados conforme a Lei nº 9.610/98.
              </p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
