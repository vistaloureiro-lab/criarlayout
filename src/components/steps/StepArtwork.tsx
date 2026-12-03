import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  ImagePlus,
  RotateCcw,
  Trash2,
  Type,
} from 'lucide-react';
import {
  cmToSvgUnits,
  PLACEMENT_ZONES,
  svgUnitsToCm,
  TEXTILE_PALETTE,
} from '../../data/palette';
import {
  ApplicationMethod,
  ArtworkItem,
  PlacementZoneId,
} from '../../types/customizer';
import { createArtworkItem } from '../../utils/customizerLogic';

interface StepArtworkProps {
  artworks: ArtworkItem[];
  selectedArtworkId: string | null;
  showAlignmentGuides: boolean;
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
  onNextStep: () => void;
}

const METHODS: ApplicationMethod[] = [
  'Bordado',
  'DTF',
  'Silk Screen',
  'Sublimação',
];

const TEXT_COLORS = [
  { label: 'Azul Marinho', hex: '#1B2A4A' },
  { label: 'Preto', hex: '#1E1E20' },
  { label: 'Branco', hex: '#FFFFFF' },
  { label: 'Vermelho', hex: '#D9141E' },
  { label: 'Amarelo Ouro', hex: '#F2B705' },
  { label: 'Verde Bandeira', hex: '#0E6B38' },
];

export const StepArtwork: React.FC<StepArtworkProps> = ({
  artworks,
  selectedArtworkId,
  showAlignmentGuides,
  onAddArtwork,
  onSelectArtwork,
  onUpdateArtwork,
  onMoveArtworkToZone,
  onRemoveArtwork,
  onToggleGuides,
  onNextStep,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [textInput, setTextInput] = useState('');
  const [textColor, setTextColor] = useState('#1B2A4A');
  const [textZone, setTextZone] = useState<PlacementZoneId>('peito_esquerdo');
  const [textMethod, setTextMethod] = useState<ApplicationMethod>('Bordado');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const selectedArtwork =
    artworks.find((a) => a.id === selectedArtworkId) ?? null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = [
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/svg+xml',
      'image/webp',
    ];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(png|jpe?g|svg|webp)$/i)) {
      setUploadError('Formato não suportado. Envie uma imagem PNG, JPG ou SVG.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        setUploadError('Não foi possível ler a imagem selecionada.');
        return;
      }

      const img = new Image();
      img.onload = () => {
        const aspect =
          img.naturalWidth > 0 && img.naturalHeight > 0
            ? img.naturalWidth / img.naturalHeight
            : 1;
        const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 26);
        const item = createArtworkItem({
          id: `art-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          kind: 'image',
          label: cleanName || 'Logotipo',
          src: dataUrl,
          aspectRatio: aspect,
          zone: 'peito_esquerdo',
          method: 'Bordado',
        });
        onAddArtwork(item);
      };
      img.onerror = () => {
        setUploadError('Erro ao carregar a imagem. Tente outro arquivo.');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddText = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = textInput.trim();
    if (!trimmed) return;

    const estAspect = Math.max(1.8, Math.min(8, trimmed.length * 0.56));
    const item = createArtworkItem({
      id: `txt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: 'text',
      label: trimmed.slice(0, 24),
      text: trimmed,
      textColor,
      aspectRatio: estAspect,
      zone: textZone,
      method: textMethod,
    });
    onAddArtwork(item);
    setTextInput('');
  };

  const selectedWidthCm = selectedArtwork
    ? svgUnitsToCm(selectedArtwork.width)
    : 8.5;
  const selectedHeightCm = selectedArtwork
    ? svgUnitsToCm(selectedArtwork.height)
    : 4.0;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs text-[#5C514B] leading-relaxed">
        Envie o logotipo da empresa ou adicione um texto. Arraste diretamente na
        camisa ou use os botões de posição rápida.
      </p>

      {/* Upload Image Card */}
      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
          onChange={handleFileChange}
          className="sr-only"
          id="logo-upload-input"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl border-2 border-dashed border-[#C40014]/40 bg-[#FFF7F7] hover:bg-[#FFEEEE] hover:border-[#C40014] text-[#C40014] font-bold text-xs transition-colors"
        >
          <ImagePlus className="w-4 h-4 shrink-0" />
          <span>Enviar Logotipo (PNG, JPG ou SVG)</span>
        </button>
        {uploadError && (
          <p className="mt-1.5 text-[11px] text-[#C40014] font-medium">
            {uploadError}
          </p>
        )}
      </div>

      {/* Add Custom Text Box */}
      <form
        onSubmit={handleAddText}
        className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-3 space-y-2.5"
      >
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#261F1B]">
          <Type className="w-3.5 h-3.5 text-[#C40014]" />
          <span>Adicionar Texto (Nome, Cargo ou Empresa)</span>
        </div>

        <input
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="Ex: VISTALOUREIRO ou Maria Silva"
          aria-label="Texto personalizado para estampa ou bordado"
          className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs text-[#261F1B] placeholder:text-stone-400 focus:border-[#C40014] outline-none"
        />

        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="block text-[10.5px] font-semibold text-[#6D625B] mb-1">
              Local inicial
            </span>
            <select
              value={textZone}
              onChange={(e) => setTextZone(e.target.value as PlacementZoneId)}
              className="w-full px-2 py-1.5 rounded-lg border border-stone-300 bg-white text-[11px] font-medium text-[#261F1B] outline-none focus:border-[#C40014]"
            >
              {(Object.keys(PLACEMENT_ZONES) as PlacementZoneId[]).map((z) => (
                <option key={z} value={z}>
                  {PLACEMENT_ZONES[z].label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-[10.5px] font-semibold text-[#6D625B] mb-1">
              Técnica
            </span>
            <select
              value={textMethod}
              onChange={(e) =>
                setTextMethod(e.target.value as ApplicationMethod)
              }
              className="w-full px-2 py-1.5 rounded-lg border border-stone-300 bg-white text-[11px] font-medium text-[#261F1B] outline-none focus:border-[#C40014]"
            >
              {METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-1.5">
            {TEXT_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setTextColor(c.hex)}
                title={c.label}
                aria-label={`Cor do texto: ${c.label}`}
                className={`w-5 h-5 rounded-full border ${
                  textColor === c.hex
                    ? 'ring-2 ring-[#C40014] ring-offset-1 border-[#C40014]'
                    : 'border-stone-300'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
            <input
              type="color"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              title="Outra cor para o texto"
              aria-label="Cor personalizada do texto"
              className="w-5 h-5 rounded cursor-pointer border border-stone-300 bg-white p-0"
            />
          </div>

          <button
            type="submit"
            disabled={!textInput.trim()}
            className="px-3 py-1.5 rounded-lg bg-[#C40014] hover:bg-[#A60010] disabled:opacity-40 text-white text-xs font-bold whitespace-nowrap transition-colors"
          >
            Inserir Texto
          </button>
        </div>
      </form>

      {/* Alignment Guides Toggle */}
      <button
        type="button"
        onClick={() => onToggleGuides(!showAlignmentGuides)}
        className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-[#352B25] transition-colors"
      >
        <span className="flex items-center gap-2">
          {showAlignmentGuides ? (
            <Eye className="w-3.5 h-3.5 text-[#C40014]" />
          ) : (
            <EyeOff className="w-3.5 h-3.5 text-[#6D625B]" />
          )}
          <span>Guias de alinhamento na camisa</span>
        </span>
        <span className="text-[11px] font-bold text-[#C40014]">
          {showAlignmentGuides ? 'Visíveis' : 'Ocultas'}
        </span>
      </button>

      {/* Active Artwork Controls */}
      {selectedArtwork && (
        <div className="rounded-xl border border-[#C40014]/35 bg-[#FFF9F9] p-3 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#C40014]">
                Editando Aplicação
              </span>
              <span className="block text-xs font-bold text-[#261F1B] truncate">
                {selectedArtwork.kind === 'text'
                  ? `"${selectedArtwork.text}"`
                  : selectedArtwork.label}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onRemoveArtwork(selectedArtwork.id)}
              title="Remover esta estampa"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-[#C40014] hover:bg-[#FFE4E6] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remover</span>
            </button>
          </div>

          {/* Quick Placement Zones */}
          <div>
            <span className="block text-[10.5px] font-semibold text-[#6D625B] mb-1.5">
              Posição Rápida (clique para alinhar)
            </span>
            <div className="flex flex-wrap gap-1">
              {(Object.keys(PLACEMENT_ZONES) as PlacementZoneId[]).map((z) => {
                const info = PLACEMENT_ZONES[z];
                const active = selectedArtwork.zone === z;
                return (
                  <button
                    key={z}
                    type="button"
                    onClick={() => onMoveArtworkToZone(selectedArtwork.id, z)}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold border whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#C40014] text-white border-[#C40014]'
                        : 'bg-white text-[#352B25] border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    {info.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Width in cm slider */}
          <div>
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="font-semibold text-[#5C514B]">
                Tamanho aproximado
              </span>
              <span className="font-mono-tabular font-bold text-[#261F1B]">
                {selectedWidthCm.toFixed(1)} × {selectedHeightCm.toFixed(1)} cm
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={34}
              step={0.5}
              value={selectedWidthCm}
              onChange={(e) => {
                const nextW = cmToSvgUnits(parseFloat(e.target.value));
                const nextH = nextW / Math.max(0.2, selectedArtwork.aspectRatio);
                onUpdateArtwork(selectedArtwork.id, {
                  width: nextW,
                  height: nextH,
                });
              }}
              aria-label="Largura aproximada em centímetros"
              className="w-full accent-[#C40014] cursor-pointer"
            />
          </div>

          {/* Rotation & Method */}
          <div className="grid grid-cols-2 gap-2.5 items-end">
            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-semibold text-[#5C514B]">Rotação</span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateArtwork(selectedArtwork.id, { rotation: 0 })
                  }
                  className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-[#C40014] hover:underline"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span className="font-mono-tabular">
                    {selectedArtwork.rotation}°
                  </span>
                </button>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                step={1}
                value={selectedArtwork.rotation}
                onChange={(e) =>
                  onUpdateArtwork(selectedArtwork.id, {
                    rotation: parseInt(e.target.value, 10),
                  })
                }
                aria-label="Rotação em graus"
                className="w-full accent-[#C40014] cursor-pointer"
              />
            </div>

            <label className="block">
              <span className="block text-[10.5px] font-semibold text-[#5C514B] mb-1">
                Aplicação
              </span>
              <select
                value={selectedArtwork.method}
                onChange={(e) =>
                  onUpdateArtwork(
                    selectedArtwork.id,
                    { method: e.target.value as ApplicationMethod },
                    true
                  )
                }
                className="w-full px-2 py-1 rounded-lg border border-stone-300 bg-white text-[11px] font-semibold text-[#261F1B] outline-none focus:border-[#C40014]"
              >
                {METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Allow editing text string & color if kind === 'text' */}
          {selectedArtwork.kind === 'text' && (
            <div className="pt-2 border-t border-stone-200/80 space-y-2">
              <label className="block">
                <span className="block text-[10.5px] font-semibold text-[#5C514B] mb-1">
                  Editar texto
                </span>
                <input
                  type="text"
                  value={selectedArtwork.text ?? ''}
                  onChange={(e) =>
                    onUpdateArtwork(selectedArtwork.id, {
                      text: e.target.value,
                      label: e.target.value.slice(0, 24) || 'Texto',
                    })
                  }
                  className="w-full px-2.5 py-1 rounded-lg border border-stone-300 bg-white text-xs text-[#261F1B] outline-none focus:border-[#C40014]"
                />
              </label>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10.5px] font-semibold text-[#5C514B] mr-1">
                  Cor:
                </span>
                {TEXTILE_PALETTE.slice(0, 8).map((sw) => (
                  <button
                    key={sw.id}
                    type="button"
                    title={sw.name}
                    onClick={() =>
                      onUpdateArtwork(selectedArtwork.id, { textColor: sw.hex })
                    }
                    className={`w-4 h-4 rounded-full border ${
                      selectedArtwork.textColor === sw.hex
                        ? 'ring-2 ring-[#C40014] border-[#C40014]'
                        : 'border-stone-300'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* List of Applied Artworks */}
      {artworks.length > 0 && (
        <div>
          <span className="block text-[11px] font-display font-bold uppercase tracking-wider text-[#6D625B] mb-1.5">
            Aplicações na Peça ({artworks.length})
          </span>
          <div className="space-y-1.5">
            {artworks.map((item) => {
              const isSel = item.id === selectedArtworkId;
              const zoneLabel = PLACEMENT_ZONES[item.zone]?.shortLabel ?? '';
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-xs ${
                    isSel
                      ? 'border-[#C40014] bg-[#FFF5F5]'
                      : 'border-stone-200 bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectArtwork(item.id)}
                    className="flex-1 min-w-0 text-left"
                  >
                    <span className="block font-semibold text-[#261F1B] truncate">
                      {item.kind === 'text' ? `"${item.text}"` : item.label}
                    </span>
                    <span className="block text-[10.5px] text-[#6D625B] font-mono-tabular">
                      {zoneLabel} · {svgUnitsToCm(item.width).toFixed(1)}×
                      {svgUnitsToCm(item.height).toFixed(1)} cm
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveArtwork(item.id)}
                    aria-label={`Remover ${item.label}`}
                    className="p-1 text-stone-400 hover:text-[#C40014] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onNextStep}
        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#352B25] hover:bg-[#261F1B] text-white text-xs font-bold whitespace-nowrap transition-colors"
      >
        <span>Passo 3: Conferência e Salvar Ficha A3</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};
