import { ColorSwatch, PlacementZoneId } from '../types/customizer';

/**
 * Calibration constant:
 * On the supplied SVG, the front polo chest span is ~336 SVG units (x: 360..696).
 * Using a standard adult size M chest width of 52 cm gives ~6.46 SVG units per cm.
 */
export const SVG_UNITS_PER_CM = 6.46;

export const TEXTILE_PALETTE: ColorSwatch[] = [
  // Neutros
  { id: 'branco', name: 'Branco', hex: '#FFFFFF', group: 'Neutros' },
  { id: 'off-white', name: 'Off-White', hex: '#F3EFE6', group: 'Neutros' },
  { id: 'cinza-mescla', name: 'Cinza Mescla', hex: '#C7C9CC', group: 'Neutros' },
  { id: 'grafite', name: 'Cinza Grafite', hex: '#4B4E53', group: 'Neutros' },
  { id: 'preto', name: 'Preto', hex: '#1E1E20', group: 'Neutros' },
  { id: 'bege-areia', name: 'Bege Areia', hex: '#D8C7AE', group: 'Neutros' },
  { id: 'marrom-cafe', name: 'Marrom Café', hex: '#4A3329', group: 'Neutros' },

  // Azuis e Verdes
  { id: 'azul-marinho', name: 'Azul Marinho', hex: '#1B2A4A', group: 'Azuis e Verdes' },
  { id: 'azul-royal', name: 'Azul Royal', hex: '#1B499B', group: 'Azuis e Verdes' },
  { id: 'azul-celeste', name: 'Azul Celeste', hex: '#5FA8D3', group: 'Azuis e Verdes' },
  { id: 'azul-turquesa', name: 'Azul Petróleo', hex: '#165E63', group: 'Azuis e Verdes' },
  { id: 'verde-bandeira', name: 'Verde Bandeira', hex: '#0E6B38', group: 'Azuis e Verdes' },
  { id: 'verde-militar', name: 'Verde Militar', hex: '#46543C', group: 'Azuis e Verdes' },

  // Quentes e Especiais
  { id: 'vermelho', name: 'Vermelho', hex: '#D9141E', group: 'Quentes e Especiais' },
  { id: 'bordo', name: 'Bordô', hex: '#751524', group: 'Quentes e Especiais' },
  { id: 'amarelo-ouro', name: 'Amarelo Ouro', hex: '#F2B705', group: 'Quentes e Especiais' },
  { id: 'laranja', name: 'Laranja', hex: '#EA5B1C', group: 'Quentes e Especiais' },
  { id: 'rosa-bebe', name: 'Rosa Bebê', hex: '#F2B8C6', group: 'Quentes e Especiais' },
  { id: 'roxo', name: 'Roxo', hex: '#5A2D82', group: 'Quentes e Especiais' },
];

export const FABRIC_OPTIONS: string[] = [
  'Malha Piquet PA (50% Algodão / 50% Poliéster)',
  'Dry-liso, sublimação total.',
  'Malha Piquet 100% Algodão',
  'Malha PV (Poliviscose Anti-Pilling)',
  'Algodão 30.1 Penteado',
];

export interface PlacementZoneInfo {
  id: PlacementZoneId;
  label: string;
  shortLabel: string;
  x: number;
  y: number;
  defaultWidthCm: number;
  maxWidthCm: number;
  view: 'Frente' | 'Costas' | 'Manga';
}

export const PLACEMENT_ZONES: Record<PlacementZoneId, PlacementZoneInfo> = {
  peito_esquerdo: {
    id: 'peito_esquerdo',
    label: 'Peito Esquerdo',
    shortLabel: 'Peito Esq.',
    x: 616,
    y: 418,
    defaultWidthCm: 8.5,
    maxWidthCm: 13,
    view: 'Frente',
  },
  peito_direito: {
    id: 'peito_direito',
    label: 'Peito Direito',
    shortLabel: 'Peito Dir.',
    x: 440,
    y: 418,
    defaultWidthCm: 8.5,
    maxWidthCm: 13,
    view: 'Frente',
  },
  frente_centro: {
    id: 'frente_centro',
    label: 'Centro Frente',
    shortLabel: 'Centro Frente',
    x: 525,
    y: 535,
    defaultWidthCm: 24,
    maxWidthCm: 32,
    view: 'Frente',
  },
  costas_centro: {
    id: 'costas_centro',
    label: 'Costas (Centro)',
    shortLabel: 'Costas Centro',
    x: 1156,
    y: 420,
    defaultWidthCm: 26,
    maxWidthCm: 34,
    view: 'Costas',
  },
  costas_nuca: {
    id: 'costas_nuca',
    label: 'Costas (Nuca)',
    shortLabel: 'Nuca',
    x: 1156,
    y: 296,
    defaultWidthCm: 10,
    maxWidthCm: 16,
    view: 'Costas',
  },
  manga_esquerda: {
    id: 'manga_esquerda',
    label: 'Manga Esquerda',
    shortLabel: 'Manga Esq.',
    x: 758,
    y: 455,
    defaultWidthCm: 7.5,
    maxWidthCm: 11,
    view: 'Manga',
  },
  manga_direita: {
    id: 'manga_direita',
    label: 'Manga Direita',
    shortLabel: 'Manga Dir.',
    x: 298,
    y: 455,
    defaultWidthCm: 7.5,
    maxWidthCm: 11,
    view: 'Manga',
  },
};

export function normalizeHex(hex: string): string {
  const cleaned = hex.trim().toUpperCase();
  if (/^#[0-9A-F]{6}$/.test(cleaned)) return cleaned;
  if (/^#[0-9A-F]{3}$/.test(cleaned)) {
    const [, r, g, b] = cleaned;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return '#E2E2E2';
}

export function findColorName(hex: string): string {
  const normalized = normalizeHex(hex);
  const match = TEXTILE_PALETTE.find(
    (swatch) => normalizeHex(swatch.hex) === normalized
  );
  if (match) return match.name;
  if (normalized === '#E2E2E2') return 'Cinza Claro Padrão';
  return `Personalizada (${normalized})`;
}

export function darkenHex(hex: string, amount = 0.14): string {
  const norm = normalizeHex(hex);
  const num = parseInt(norm.slice(1), 16);
  const r = Math.max(0, Math.round(((num >> 16) & 255) * (1 - amount)));
  const g = Math.max(0, Math.round(((num >> 8) & 255) * (1 - amount)));
  const b = Math.max(0, Math.round((num & 255) * (1 - amount)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b)
    .toString(16)
    .slice(1)
    .toUpperCase()}`;
}

export function getContrastTextColor(hex: string): '#FFFFFF' | '#1E1E20' {
  const norm = normalizeHex(hex);
  const num = parseInt(norm.slice(1), 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#1E1E20' : '#FFFFFF';
}

export function svgUnitsToCm(units: number): number {
  return Math.round((units / SVG_UNITS_PER_CM) * 10) / 10;
}

export function cmToSvgUnits(cm: number): number {
  return cm * SVG_UNITS_PER_CM;
}
