import React, { useState } from 'react';
import { ArrowRight, User } from 'lucide-react';
import { normalizeDesignerName } from '../utils/customizerLogic';

interface NamePromptScreenProps {
  initialName?: string;
  onSubmitName: (name: string) => void;
}

export const NamePromptScreen: React.FC<NamePromptScreenProps> = ({
  initialName = '',
  onSubmitName,
}) => {
  const [nameInput, setNameInput] = useState(initialName);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizeDesignerName(nameInput);
    if (!clean) {
      setError('Por favor, informe como você gostaria de ser chamado(a).');
      return;
    }
    setError(null);
    onSubmitName(clean);
  };

  return (
    <div className="min-h-screen bg-[#EBE7E1] text-[#261F1B] flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-stone-200/90 shadow-[0_20px_56px_rgba(38,31,27,0.12)] overflow-hidden">
        {/* Top Crimson Brand Accent Bar */}
        <div className="h-1.5 bg-[#C40014] w-full" />

        <div className="px-6 py-8 sm:px-10 sm:py-10 flex flex-col items-center text-center">
          {/* Company Logo */}
          <div className="h-16 w-48 sm:h-[72px] sm:w-56 rounded-xl overflow-hidden border border-stone-200/80 bg-[#F7F6F4] mb-6 shadow-xs">
            <img
              src="/assets/aistudio/background_83241875.png"
              alt="VistaLoureiro"
              className="w-full h-full object-cover object-center scale-[1.18]"
            />
          </div>

          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#261F1B] tracking-tight">
            Como você gostaria de ser chamado(a)?
          </h1>
          <p className="mt-2 text-sm text-[#5C514B] max-w-md leading-relaxed">
            Informe seu nome para personalizar o atendimento e identificar você
            na criação da sua peça.
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="w-full mt-6 space-y-4 text-left"
          >
            <div>
              <label
                htmlFor="designer-name-input"
                className="block text-xs font-bold uppercase tracking-wider text-[#6D625B] mb-1.5"
              >
                Seu nome ou apelido
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-[#8E8782] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="designer-name-input"
                  type="text"
                  autoFocus
                  autoComplete="given-name"
                  maxLength={50}
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Ex: Maria Silva"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-[#FAF9F7] text-sm font-medium text-[#261F1B] placeholder:text-stone-400 outline-none transition-colors ${
                    error
                      ? 'border-[#C40014] bg-[#FFF8F8] focus:border-[#C40014]'
                      : 'border-stone-300 focus:border-[#C40014] focus:bg-white'
                  }`}
                />
              </div>
              {error && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-semibold text-[#C40014]"
                >
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#C40014] hover:bg-[#A60010] active:bg-[#8E000D] text-white font-display text-sm sm:text-base font-bold shadow-sm transition-colors"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
