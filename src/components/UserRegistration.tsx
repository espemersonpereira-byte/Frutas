import React, { useState } from 'react';
import { UserCheck, Sparkles, ArrowLeft } from 'lucide-react';
import { ALL_FRUITS, FruitId } from '../data/fruits';
import { FruitSvg } from './FruitSvg';
import { UserProfile } from '../utils/storage';
import { soundFX } from '../utils/sound';

interface UserRegistrationProps {
  initialProfile: UserProfile | null;
  onCompleteRegistration: (profile: UserProfile) => void;
  onBack?: () => void;
}

export const UserRegistration: React.FC<UserRegistrationProps> = ({
  initialProfile,
  onCompleteRegistration,
  onBack,
}) => {
  const [name, setName] = useState<string>(initialProfile?.name || '');
  const [favoriteFruit, setFavoriteFruit] = useState<FruitId>(
    initialProfile?.favoriteFruit || 'strawberry'
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Digite seu nome ou apelido (mínimo 2 letras).');
      soundFX.playInvalidSwap();
      return;
    }

    soundFX.playLevelClear(3);
    onCompleteRegistration({
      name: trimmed,
      favoriteFruit,
      registeredAt: initialProfile?.registeredAt || new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-rose-950 via-slate-950 to-indigo-950 text-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-slate-900/90 border-2 border-rose-400/40 p-6 sm:p-7 shadow-2xl backdrop-blur-md relative">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mb-4 min-h-[42px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar</span>
          </button>
        )}

        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-rose-500/30 to-amber-500/30 border-2 border-amber-300 p-2.5 shadow-xl animate-fruit-bob">
            <FruitSvg fruitId={favoriteFruit} />
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 mt-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>BEM-VINDO AO FRUTA CRUSH SAGA</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
            Cadastro do Jogador
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Escolha seu nome e sua fruta favorita para salvar sua jornada
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="player-name"
              className="block text-xs font-bold text-slate-200 mb-2"
            >
              Seu Nome ou Apelido
            </label>
            <input
              id="player-name"
              type="text"
              maxLength={24}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Ex: Emerson"
              className="w-full min-h-[50px] px-4 py-3 rounded-2xl bg-slate-950 border-2 border-white/15 focus:border-amber-300 focus:outline-none text-white font-semibold text-base placeholder:text-slate-500"
              autoFocus
            />
            {error && (
              <p className="text-xs font-bold text-rose-400 mt-1.5">{error}</p>
            )}
          </div>

          <div>
            <div className="text-xs font-bold text-slate-200 mb-2">
              Escolha sua Fruta Avatar
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {ALL_FRUITS.map((fruit) => {
                const isSelected = fruit.id === favoriteFruit;
                return (
                  <button
                    key={fruit.id}
                    type="button"
                    onClick={() => {
                      setFavoriteFruit(fruit.id);
                      soundFX.playSwap();
                    }}
                    className={`min-h-[64px] rounded-2xl p-2 flex flex-col items-center justify-center border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-b from-amber-400/25 to-rose-500/25 border-amber-300 scale-105 shadow-lg'
                        : 'bg-slate-950/75 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="w-9 h-9">
                      <FruitSvg fruitId={fruit.id} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-200 mt-1">
                      {fruit.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 hover:opacity-95 text-white font-display font-bold text-base shadow-xl border-2 border-white/80 flex items-center justify-center gap-2 active:scale-95 transition-transform cursor-pointer"
          >
            <UserCheck className="w-5 h-5" />
            <span>
              {initialProfile ? 'Salvar Perfil' : 'Confirmar e Ir para o Início'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
