import React, { useId, useRef, useState } from 'react';
import { POLO_SVG_DATA } from '../data/poloSvgData';
import { darkenHex, PLACEMENT_ZONES, svgUnitsToCm } from '../data/palette';
import {
  ArtworkItem,
  GarmentPartId,
  PlacementZoneId,
  StepId,
} from '../types/customizer';

export function computeArtworkTextFontSize(artwork: ArtworkItem): number {
  const len = Math.max(2, (artwork.text ?? artwork.label).length);
  const byWidth = (artwork.width * 0.92) / (len * 0.58);
  const byHeight = artwork.height * 0.78;
  return Math.max(8, Math.min(byWidth, byHeight));
}

interface PoloSvgProps {
  partColors: Record<GarmentPartId, string>;
  artworks: ArtworkItem[];
  activeStep: StepId;
  selectedPartId: GarmentPartId;
  selectedArtworkId: string | null;
  showAlignmentGuides: boolean;
  isExportMode?: boolean;
  onSelectPart?: (partId: GarmentPartId) => void;
  onSelectArtwork?: (id: string | null) => void;
  onUpdateArtwork?: (
    id: string,
    patch: Partial<ArtworkItem>,
    recordHistory?: boolean
  ) => void;
  onClickZoneGuide?: (zoneId: PlacementZoneId) => void;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  className?: string;
}

type DragMode =
  | {
      type: 'move';
      artworkId: string;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
    }
  | {
      type: 'resize';
      artworkId: string;
      centerX: number;
      centerY: number;
      startDist: number;
      origWidth: number;
      aspectRatio: number;
    }
  | {
      type: 'rotate';
      artworkId: string;
      centerX: number;
      centerY: number;
    };

export const PoloSvg: React.FC<PoloSvgProps> = ({
  partColors,
  artworks,
  activeStep,
  selectedPartId,
  selectedArtworkId,
  showAlignmentGuides,
  isExportMode = false,
  onSelectPart,
  onSelectArtwork,
  onUpdateArtwork,
  onClickZoneGuide,
  svgRef: externalRef,
  className = '',
}) => {
  const internalRef = useRef<SVGSVGElement | null>(null);
  const svgElementRef = externalRef ?? internalRef;
  const uid = useId().replace(/:/g, '');
  const [hoveredPart, setHoveredPart] = useState<GarmentPartId | null>(null);
  const [dragState, setDragState] = useState<DragMode | null>(null);

  const clipBodyId = `clippath-body-${uid}`;
  const clipSleeveBackId = `clippath-sback-${uid}`;
  const clipSleeveFrontId = `clippath-sfront-${uid}`;
  const clipLabelId = `clippath-label-${uid}`;
  const selectedGlowId = `glow-sel-${uid}`;
  const hoverGlowId = `glow-hov-${uid}`;

  const toSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgElementRef.current;
    if (!svg) return { x: 0, y: 0 };
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const transformed = pt.matrixTransform(ctm.inverse());
    return { x: transformed.x, y: transformed.y };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragState || !onUpdateArtwork || isExportMode) return;
    const pt = toSvgCoords(e.clientX, e.clientY);

    if (dragState.type === 'move') {
      const dx = pt.x - dragState.startX;
      const dy = pt.y - dragState.startY;
      onUpdateArtwork(dragState.artworkId, {
        x: Math.max(230, Math.min(1450, dragState.origX + dx)),
        y: Math.max(205, Math.min(985, dragState.origY + dy)),
      });
    } else if (dragState.type === 'resize') {
      const currentDist = Math.max(
        10,
        Math.hypot(pt.x - dragState.centerX, pt.y - dragState.centerY)
      );
      const scale = currentDist / Math.max(10, dragState.startDist);
      const nextWidth = Math.max(
        18,
        Math.min(260, dragState.origWidth * scale)
      );
      const nextHeight = Math.max(
        10,
        nextWidth / Math.max(0.2, dragState.aspectRatio)
      );
      onUpdateArtwork(dragState.artworkId, {
        width: nextWidth,
        height: nextHeight,
      });
    } else if (dragState.type === 'rotate') {
      const angleRad = Math.atan2(
        pt.y - dragState.centerY,
        pt.x - dragState.centerX
      );
      const deg = Math.round((angleRad * 180) / Math.PI + 90);
      const normalized = ((deg + 180) % 360) - 180;
      onUpdateArtwork(dragState.artworkId, {
        rotation: normalized,
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragState) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if not captured
    }
    setDragState(null);
  };

  const interactiveParts = !isExportMode && Boolean(onSelectPart);

  const partProps = (partId: GarmentPartId) => {
    const isSelected =
      !isExportMode && activeStep === 'colors' && selectedPartId === partId;
    const isHovered = !isExportMode && interactiveParts && hoveredPart === partId;

    return {
      'data-part-id': partId,
      style: {
        cursor: interactiveParts ? 'pointer' : 'default',
        filter: isHovered
          ? `url(#${hoverGlowId})`
          : isSelected
            ? `url(#${selectedGlowId})`
            : undefined,
      },
      onMouseEnter: interactiveParts ? () => setHoveredPart(partId) : undefined,
      onMouseLeave: interactiveParts
        ? () => setHoveredPart((curr) => (curr === partId ? null : curr))
        : undefined,
      onClick: interactiveParts
        ? (e: React.MouseEvent) => {
            e.stopPropagation();
            onSelectPart?.(partId);
          }
        : undefined,
    };
  };

  const sleeveShade = darkenHex(partColors.MANGAS, 0.11);

  return (
    <svg
      ref={svgElementRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="210 185 1265 825"
      className={`select-none ${className}`}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={() => {
        if (!isExportMode && activeStep === 'artwork') {
          onSelectArtwork?.(null);
        }
      }}
      role="img"
      aria-label="Desenho técnico vetorial frente e costas da camisa polo personalizável"
    >
      <defs>
        <clipPath id={clipBodyId}>
          <path d={POLO_SVG_DATA.clipPaths.body} fill="none" />
        </clipPath>
        <clipPath id={clipSleeveBackId}>
          <path
            d={POLO_SVG_DATA.clipPaths.sleeveBack}
            fill="none"
            clipRule="evenodd"
          />
        </clipPath>
        <clipPath id={clipSleeveFrontId}>
          <path
            d={POLO_SVG_DATA.clipPaths.sleeveFront}
            fill="none"
            clipRule="evenodd"
          />
        </clipPath>
        <clipPath id={clipLabelId}>
          <rect x="511.75" y="247.09" width="26.25" height="30.38" fill="none" />
        </clipPath>

        {!isExportMode && (
          <>
            <filter
              id={selectedGlowId}
              x="-4%"
              y="-4%"
              width="108%"
              height="108%"
            >
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="3.5"
                floodColor="#C40014"
                floodOpacity="0.45"
              />
            </filter>
            <filter
              id={hoverGlowId}
              x="-4%"
              y="-4%"
              width="108%"
              height="108%"
            >
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="5"
                floodColor="#C40014"
                floodOpacity="0.7"
              />
            </filter>
          </>
        )}
      </defs>

      {/* CORPO_COSTAS */}
      <path
        id="CORPO_COSTAS"
        d={POLO_SVG_DATA.corpoCostas}
        fill={partColors.CORPO_COSTAS}
        {...partProps('CORPO_COSTAS')}
      />

      {/* CORPO_FRENTE */}
      <g id="CORPO_FRENTE" {...partProps('CORPO_FRENTE')}>
        <g clipPath={`url(#${clipBodyId})`}>
          {POLO_SVG_DATA.corpoFrente.paths.map((d, i) => (
            <path key={`cf-p-${i}`} d={d} fill={partColors.CORPO_FRENTE} />
          ))}
          <rect
            x="234.91"
            y="210.4"
            width="590.4"
            height="817.89"
            fill={partColors.CORPO_FRENTE}
          />
          {/* Preserved chest shadow under collar (.st13 opacity 0.2) */}
          <path
            d={POLO_SVG_DATA.corpoFrente.shadowPath}
            fill="#000000"
            opacity={0.2}
          />
        </g>
      </g>

      {/* MANGAS */}
      <g id="MANGAS" {...partProps('MANGAS')}>
        <g>
          <path
            d={POLO_SVG_DATA.mangas.shadePaths[0]}
            fill={sleeveShade}
            fillRule="evenodd"
          />
          <path
            d={POLO_SVG_DATA.mangas.shadePaths[1]}
            fill={sleeveShade}
            fillRule="evenodd"
          />
          <g clipPath={`url(#${clipSleeveBackId})`}>
            <path
              d={POLO_SVG_DATA.mangas.mainPaths[0]}
              fill={partColors.MANGAS}
            />
          </g>
        </g>
        <g>
          <path
            d={POLO_SVG_DATA.mangas.shadePaths[2]}
            fill={sleeveShade}
            fillRule="evenodd"
          />
          <path
            d={POLO_SVG_DATA.mangas.shadePaths[3]}
            fill={sleeveShade}
            fillRule="evenodd"
          />
          <path
            d={POLO_SVG_DATA.mangas.shadePaths[4]}
            fill={sleeveShade}
            fillRule="evenodd"
          />
          <g clipPath={`url(#${clipSleeveFrontId})`}>
            <path
              d={POLO_SVG_DATA.mangas.mainPaths[1]}
              fill={partColors.MANGAS}
            />
          </g>
        </g>
      </g>

      {/* PUNHOS */}
      <g id="PUNHOS" {...partProps('PUNHOS')}>
        {POLO_SVG_DATA.punhos.map((d, i) => (
          <path
            key={`punho-${i}`}
            d={d}
            fill={partColors.PUNHOS}
            fillRule="evenodd"
          />
        ))}
      </g>

      {/* CONTORNO_FRENTE (seams & hem stitching - non-colorable) */}
      <g id="CONTORNO_FRENTE" pointerEvents="none">
        {POLO_SVG_DATA.contornoFrente.map((d, i) => (
          <path key={`ct-f-${i}`} d={d} fill="#353535" />
        ))}
      </g>

      {/* PEITILHO_INTERNO */}
      <g id="PEITILHO_INTERNO" {...partProps('PEITILHO_INTERNO')}>
        {POLO_SVG_DATA.peitilhoInterno.map((d, i) => (
          <path key={`pi-${i}`} d={d} fill={partColors.PEITILHO_INTERNO} />
        ))}
      </g>

      {/* VIÉS_REFORÇO_GOLA */}
      <path
        id="VIÉS_REFORÇO_GOLA"
        d={POLO_SVG_DATA.viesReforcoGola}
        fill={partColors['VIÉS_REFORÇO_GOLA']}
        {...partProps('VIÉS_REFORÇO_GOLA')}
      />

      {/* GOLA (Front flaps & stand) */}
      <g id="GOLA" {...partProps('GOLA')}>
        {POLO_SVG_DATA.gola.frontPaths.map((d, i) => (
          <path key={`gola-f-${i}`} d={d} fill={partColors.GOLA} />
        ))}
      </g>

      {/* ETIQUETA (Woven brand label - preserved) */}
      <g id="ETIQUETA" pointerEvents="none">
        <g clipPath={`url(#${clipLabelId})`}>
          {POLO_SVG_DATA.etiquetaElements.map((el, idx) => {
            const attrs = el.attrs as Record<string, string | undefined>;
            if (el.tag === 'rect') {
              return (
                <rect
                  key={`etq-${idx}`}
                  x={attrs.x}
                  y={attrs.y}
                  width={attrs.width}
                  height={attrs.height}
                  fill={attrs.fill}
                />
              );
            }
            if (el.tag === 'polygon') {
              return (
                <polygon
                  key={`etq-${idx}`}
                  points={attrs.points}
                  fill={attrs.fill}
                />
              );
            }
            if (el.tag === 'text') {
              return (
                <text
                  key={`etq-${idx}`}
                  transform={attrs.transform}
                  fill={attrs.fill}
                  fontFamily={attrs['font-family']}
                  fontSize={attrs['font-size']}
                  fontWeight={attrs['font-weight']}
                >
                  {el.text}
                </text>
              );
            }
            return (
              <path
                key={`etq-${idx}`}
                d={attrs.d}
                fill={attrs.fill}
                stroke={attrs.stroke}
                strokeWidth={attrs['stroke-width']}
                strokeMiterlimit={attrs['stroke-miterlimit']}
              />
            );
          })}
        </g>
      </g>

      {/* PEITILHO_EXTERNO */}
      <g id="PEITILHO_EXTERNO" {...partProps('PEITILHO_EXTERNO')}>
        {POLO_SVG_DATA.peitilhoExterno.map((d, i) => (
          <path key={`pe-${i}`} d={d} fill={partColors.PEITILHO_EXTERNO} />
        ))}
      </g>

      {/* CONTORNO (front collar & placket seams - non-colorable) */}
      <g id="CONTORNO" pointerEvents="none">
        {POLO_SVG_DATA.contorno.map((d, i) => (
          <path key={`ct-${i}`} d={d} fill="#353535" />
        ))}
      </g>

      {/* FRISO_GOLA (front collar piping) */}
      <g id="FRISO_GOLA" {...partProps('FRISO_GOLA')}>
        {POLO_SVG_DATA.frisoGola.frontPaths.map((d, i) => (
          <path key={`fg-f-${i}`} d={d} fill={partColors.FRISO_GOLA} />
        ))}
      </g>

      {/* BOTÕES */}
      <g id="BOTÕES" {...partProps('BOTÕES')}>
        {POLO_SVG_DATA.botoes.map((btn, i) => (
          <circle
            key={`btn-${i}`}
            cx={btn.cx}
            cy={btn.cy}
            r={btn.r}
            fill={partColors['BOTÕES']}
          />
        ))}
      </g>

      {/* SOMBRA_BOTÕES (stitch dot shadows - preserved) */}
      <g id="SOMBRA_BOTÕES" pointerEvents="none">
        {POLO_SVG_DATA.sombraBotoes.map((dot, i) => (
          <circle
            key={`sbtn-${i}`}
            cx={dot.cx}
            cy={dot.cy}
            r={dot.r}
            fill="#000000"
            opacity={0.2}
          />
        ))}
      </g>

      {/* CONTORNO_COSTAS (back seams + nested back collar & back collar piping) */}
      <g id="CONTORNO_COSTAS">
        <g pointerEvents="none">
          {POLO_SVG_DATA.contornoCostas.slice(0, -1).map((d, i) => (
            <path key={`ct-c-${i}`} d={d} fill="#353535" />
          ))}
        </g>
        {/* Back Collar fill (linked to GOLA) */}
        {POLO_SVG_DATA.gola.backPaths.map((d, i) => (
          <path
            key={`gola-b-${i}`}
            d={d}
            fill={partColors.GOLA}
            {...partProps('GOLA')}
          />
        ))}
        {/* Back Collar outline */}
        <path
          d={POLO_SVG_DATA.contornoCostas[POLO_SVG_DATA.contornoCostas.length - 1]}
          fill="#353535"
          pointerEvents="none"
        />
        {/* Back Collar Piping (linked to FRISO_GOLA) */}
        {POLO_SVG_DATA.frisoGola.backPaths.map((d, i) => (
          <path
            key={`fg-b-${i}`}
            d={d}
            fill={partColors.FRISO_GOLA}
            {...partProps('FRISO_GOLA')}
          />
        ))}
      </g>

      {/* FRISOS_MANGA (cuff piping) */}
      <g id="FRISOS_MANGA" {...partProps('FRISOS_MANGA')}>
        {POLO_SVG_DATA.frisosManga.map((d, i) => (
          <path key={`fm-${i}`} d={d} fill={partColors.FRISOS_MANGA} />
        ))}
      </g>

      {/* Discreet Alignment Zone Guides (Step 2 only, hidden in export) */}
      {!isExportMode && activeStep === 'artwork' && showAlignmentGuides && (
        <g id="ALIGNMENT_GUIDES">
          {(Object.keys(PLACEMENT_ZONES) as PlacementZoneId[]).map((zoneKey) => {
            const z = PLACEMENT_ZONES[zoneKey];
            const guideW =
              zoneKey === 'frente_centro' || zoneKey === 'costas_centro'
                ? 150
                : zoneKey === 'costas_nuca'
                  ? 74
                  : 58;
            const guideH =
              zoneKey === 'frente_centro' || zoneKey === 'costas_centro'
                ? 110
                : zoneKey === 'costas_nuca'
                  ? 26
                  : 46;

            return (
              <g
                key={zoneKey}
                style={{ cursor: onClickZoneGuide ? 'pointer' : 'default' }}
                onClick={(e) => {
                  e.stopPropagation();
                  onClickZoneGuide?.(zoneKey);
                }}
              >
                <rect
                  x={z.x - guideW / 2}
                  y={z.y - guideH / 2}
                  width={guideW}
                  height={guideH}
                  rx={6}
                  fill="rgba(196, 0, 20, 0.04)"
                  stroke="#C40014"
                  strokeOpacity={0.38}
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                />
                <circle
                  cx={z.x}
                  cy={z.y}
                  r={2.5}
                  fill="#C40014"
                  fillOpacity={0.55}
                />
                <text
                  x={z.x}
                  y={z.y + guideH / 2 + 13}
                  textAnchor="middle"
                  fill="#8B111C"
                  fillOpacity={0.85}
                  fontSize="11px"
                  fontWeight="600"
                  fontFamily="DM Sans, sans-serif"
                >
                  {z.shortLabel}
                </text>
              </g>
            );
          })}
        </g>
      )}

      {/* Custom Artworks Layer (Logos & Texts) */}
      <g id="ARTWORKS_LAYER">
        {artworks.map((artwork) => {
          const isSelected = !isExportMode && artwork.id === selectedArtworkId;
          const halfW = artwork.width / 2;
          const halfH = artwork.height / 2;
          const widthCm = svgUnitsToCm(artwork.width).toFixed(1);
          const heightCm = svgUnitsToCm(artwork.height).toFixed(1);

          return (
            <g
              key={artwork.id}
              transform={`translate(${artwork.x}, ${artwork.y}) rotate(${artwork.rotation})`}
              style={{ cursor: isExportMode ? 'default' : 'move' }}
              onPointerDown={(e) => {
                if (isExportMode) return;
                e.stopPropagation();
                onSelectArtwork?.(artwork.id);
                onUpdateArtwork?.(artwork.id, {}, true);
                const pt = toSvgCoords(e.clientX, e.clientY);
                svgElementRef.current?.setPointerCapture(e.pointerId);
                setDragState({
                  type: 'move',
                  artworkId: artwork.id,
                  startX: pt.x,
                  startY: pt.y,
                  origX: artwork.x,
                  origY: artwork.y,
                });
              }}
              onClick={(e) => {
                if (isExportMode) return;
                e.stopPropagation();
                onSelectArtwork?.(artwork.id);
              }}
            >
              {/* Transparent hit box */}
              <rect
                x={-halfW - 4}
                y={-halfH - 4}
                width={artwork.width + 8}
                height={artwork.height + 8}
                fill="transparent"
              />

              {artwork.kind === 'image' && artwork.src ? (
                <image
                  href={artwork.src}
                  x={-halfW}
                  y={-halfH}
                  width={artwork.width}
                  height={artwork.height}
                  preserveAspectRatio="xMidYMid meet"
                />
              ) : (
                <text
                  x={0}
                  y={0}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={artwork.textColor ?? '#1B2A4A'}
                  fontFamily={artwork.fontFamily ?? 'Plus Jakarta Sans, sans-serif'}
                  fontWeight={artwork.fontWeight ?? '700'}
                  fontSize={`${computeArtworkTextFontSize(artwork)}px`}
                >
                  {artwork.text ?? artwork.label}
                </text>
              )}

              {/* Active Selection Box + Handles (NEVER rendered in export) */}
              {isSelected && (
                <g>
                  <rect
                    x={-halfW - 4}
                    y={-halfH - 4}
                    width={artwork.width + 8}
                    height={artwork.height + 8}
                    rx={4}
                    fill="none"
                    stroke="#C40014"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                  />

                  {/* Rotation stem & handle */}
                  <line
                    x1={0}
                    y1={-halfH - 4}
                    x2={0}
                    y2={-halfH - 22}
                    stroke="#C40014"
                    strokeWidth={1.6}
                  />
                  <circle
                    cx={0}
                    cy={-halfH - 24}
                    r={6.5}
                    fill="#FFFFFF"
                    stroke="#C40014"
                    strokeWidth={2}
                    style={{ cursor: 'grab' }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onUpdateArtwork?.(artwork.id, {}, true);
                      svgElementRef.current?.setPointerCapture(e.pointerId);
                      setDragState({
                        type: 'rotate',
                        artworkId: artwork.id,
                        centerX: artwork.x,
                        centerY: artwork.y,
                      });
                    }}
                  />

                  {/* Bottom-right resize handle */}
                  <rect
                    x={halfW - 2}
                    y={halfH - 2}
                    width={12}
                    height={12}
                    rx={2.5}
                    fill="#C40014"
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    style={{ cursor: 'nwse-resize' }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onUpdateArtwork?.(artwork.id, {}, true);
                      const pt = toSvgCoords(e.clientX, e.clientY);
                      svgElementRef.current?.setPointerCapture(e.pointerId);
                      setDragState({
                        type: 'resize',
                        artworkId: artwork.id,
                        centerX: artwork.x,
                        centerY: artwork.y,
                        startDist: Math.hypot(
                          pt.x - artwork.x,
                          pt.y - artwork.y
                        ),
                        origWidth: artwork.width,
                        aspectRatio: artwork.aspectRatio,
                      });
                    }}
                  />

                  {/* Live cm dimension readout pill inside SVG editor */}
                  <g transform={`translate(0, ${halfH + 18})`}>
                    <rect
                      x={-48}
                      y={-9}
                      width={96}
                      height={18}
                      rx={4}
                      fill="#261F1B"
                    />
                    <text
                      x={0}
                      y={1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#FFFFFF"
                      fontSize="10px"
                      fontWeight="600"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {`${widthCm} × ${heightCm} cm`}
                    </text>
                  </g>
                </g>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
};
