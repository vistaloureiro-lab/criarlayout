import { computeArtworkTextFontSize } from '../components/PoloSvg';
import { CustomizerState } from '../types/customizer';

const EXPORT_W = 3508; // A3 landscape @ ~212 DPI
const EXPORT_H = 2480;
const BASE_W = 1120;
const BASE_H = 792;
const SCALE = EXPORT_W / BASE_W;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radii: { tl?: number; tr?: number; br?: number; bl?: number } | number
) {
  const r =
    typeof radii === 'number'
      ? { tl: radii, tr: radii, br: radii, bl: radii }
      : {
          tl: radii.tl ?? 0,
          tr: radii.tr ?? 0,
          br: radii.br ?? 0,
          bl: radii.bl ?? 0,
        };
  ctx.beginPath();
  ctx.moveTo(x + r.tl, y);
  ctx.lineTo(x + w - r.tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r.tr);
  ctx.lineTo(x + w, y + h - r.br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r.br, y + h);
  ctx.lineTo(x + r.bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r.bl);
  ctx.lineTo(x, y + r.tl);
  ctx.quadraticCurveTo(x, y, x + r.tl, y);
  ctx.closePath();
}

export async function exportA3SheetPng(
  state: CustomizerState,
  svgElement: SVGSVGElement
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = EXPORT_W;
  canvas.height = EXPORT_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponível.');

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  // 1. White Base + Fixed A3 Studio Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, EXPORT_W, EXPORT_H);

  ctx.save();
  ctx.scale(SCALE, SCALE); // Work in 1120 x 792 logical coordinates

  try {
    const bgImg = await loadImage('/assets/aistudio/PLANO-DE-FUNDO_b7571d16.png');
    ctx.drawImage(bgImg, 0, 0, BASE_W, BASE_H);
  } catch {
    // Fallback to white background if image fails to load
  }

  // 2. Exact User SVG Header (viewBox 0 0 1683.78 1190.55 scaled onto 1120 x 792)
  const svgHeaderScale = BASE_W / 1683.78;
  ctx.save();
  ctx.scale(svgHeaderScale, svgHeaderScale);

  const headerGrad = ctx.createLinearGradient(841.92, 145.16, 841.92, 73.08);
  headerGrad.addColorStop(0, '#bc0020');
  headerGrad.addColorStop(0.53, '#bc0020');
  headerGrad.addColorStop(1, '#c90518');
  ctx.fillStyle = headerGrad;
  const redBannerPath = new Path2D(
    'M246.44,73.08h1190.96c14.55,0,26.36,11.81,26.36,26.36v45.73H220.08v-45.73c0-14.55,11.81-26.36,26.36-26.36Z'
  );
  ctx.fill(redBannerPath);

  ctx.fillStyle = '#f7f7f7';
  const subTabPath = new Path2D(
    'M220.08,145.19h828.86v4.12c0,22.69-18.42,41.1-41.1,41.1H220.08v-45.22h0Z'
  );
  ctx.fill(subTabPath);

  const titleText = state.metadata.headerTitle || 'INSERIR TEXTO';
  const subtitleText = state.metadata.headerSubtitle || 'INSERIR TEXTO';

  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 38.74px "Ubuntu", sans-serif';
  ctx.fillText(titleText, 248.42, 122.06);

  ctx.fillStyle = '#515151';
  ctx.font = '500 26.13px "Ubuntu", sans-serif';
  ctx.fillText(subtitleText, 248.08, 175.15);

  ctx.restore();

  // 3. Serialize clean SVG (without artworks/guides) & rasterize in large central studio frame
  const svgClone = svgElement.cloneNode(true) as SVGSVGElement;
  svgClone.setAttribute('width', '1265');
  svgClone.setAttribute('height', '825');
  svgClone.querySelector('#ALIGNMENT_GUIDES')?.remove();
  svgClone.querySelector('#ARTWORKS_LAYER')?.remove();

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svgClone);
  const svgBlob = new Blob([svgString], {
    type: 'image/svg+xml;charset=utf-8',
  });
  const svgUrl = URL.createObjectURL(svgBlob);

  const stageW = 820;
  const stageH = 534;
  const vbW = 1265;
  const vbH = 825;
  const shirtScale = Math.min(stageW / vbW, stageH / vbH);
  const shirtW = vbW * shirtScale;
  const shirtH = vbH * shirtScale;
  const shirtX = (BASE_W - shirtW) / 2;
  const shirtY = 134 + (stageH - shirtH) / 2;

  try {
    const poloImg = await loadImage(svgUrl);
    ctx.drawImage(poloImg, shirtX, shirtY, shirtW, shirtH);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }

  // 4. Draw Artworks directly on Canvas in exact SVG coordinates (100% crisp)
  for (const art of state.artworks) {
    const cx = shirtX + (art.x - 210) * shirtScale;
    const cy = shirtY + (art.y - 185) * shirtScale;
    const w = art.width * shirtScale;
    const h = art.height * shirtScale;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((art.rotation * Math.PI) / 180);

    if (art.kind === 'image' && art.src) {
      try {
        const artImg = await loadImage(art.src);
        ctx.drawImage(artImg, -w / 2, -h / 2, w, h);
      } catch {
        // skip broken image
      }
    } else {
      const fontSize = computeArtworkTextFontSize(art) * shirtScale;
      ctx.fillStyle = art.textColor ?? '#1B2A4A';
      ctx.font = `${art.fontWeight ?? '700'} ${fontSize}px "${art.fontFamily ?? 'Plus Jakarta Sans'}", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(art.text ?? art.label, 0, 0);
    }

    ctx.restore();
  }

  // 5. Floor shadows & FRENTE / COSTAS labels resting on white studio floor
  const shadowY = 134 + stageH + 4;
  const frontCenterX = shirtX + (528 - 210) * shirtScale;
  const backCenterX = shirtX + (1155 - 210) * shirtScale;

  for (const [cx, caption] of [
    [frontCenterX, 'FRENTE'],
    [backCenterX, 'COSTAS'],
  ] as const) {
    const grad = ctx.createRadialGradient(cx, shadowY, 4, cx, shadowY, 144);
    grad.addColorStop(0, 'rgba(38, 31, 27, 0.28)');
    grad.addColorStop(1, 'rgba(38, 31, 27, 0)');
    ctx.save();
    ctx.translate(cx, shadowY);
    ctx.scale(1, 0.065);
    ctx.beginPath();
    ctx.arc(0, 0, 144, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#786F6A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(caption, cx, shadowY + 7);
  }

  // 6. Reference Footer matching PLANO-DE-FUNDO bottom gray strip & RL camisas mark
  // Red LAYOUT 1 tab sitting flush left right on top of the 31px bottom gray strip
  const stripTopY = BASE_H - 31;
  ctx.fillStyle = '#C40014';
  drawRoundedRect(ctx, 0, stripTopY - 34, 140, 34, { tr: 14 });
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(state.metadata.layoutTitle, 70, stripTopY - 17);

  // Contact line centered between LAYOUT 1 tab and RL camisas mark
  const footerCenterX = 140 + (BASE_W - 228 - 140) / 2;
  ctx.fillStyle = '#6F6965';
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.fillText(
    'WhatsApp: (84) 99963-0358     ·     Instagram: @vistarlcamisas',
    footerCenterX,
    stripTopY - 16
  );

  // 2-line legal notice inside the bottom gray strip
  ctx.fillStyle = '#837C77';
  ctx.font = '400 8.5px "DM Sans", sans-serif';
  ctx.fillText(
    'Este layout e suas especificações são de propriedade exclusiva. Proibida a reprodução total ou parcial.',
    footerCenterX,
    BASE_H - 20
  );
  ctx.fillText(
    '© Todos os direitos reservados conforme a Lei nº 9.610/98.',
    footerCenterX,
    BASE_H - 9
  );

  ctx.restore();

  // Trigger download
  const dataUrl = canvas.toDataURL('image/png');
  const safeTitle = (state.metadata.headerTitle || 'polo')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .toLowerCase();
  const safeLayout = (state.metadata.layoutTitle || 'layout-1')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .toLowerCase();
  const filename = `ficha-tecnica-a3-${safeTitle}-${safeLayout}.png`;

  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return filename;
}
