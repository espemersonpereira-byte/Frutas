import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Play,
  Map as MapIcon,
  Volume2,
  VolumeX,
  RotateCcw,
  Gift,
  Coins,
  Flame,
  Check,
  Sparkles,
  User,
} from 'lucide-react';
import { WORLD_BIOMES } from '../data/levels';
import { FruitSvg } from './FruitSvg';
import { PWAInstallButton } from './PWAInstallModal';
import {
  DAILY_REWARD_TIERS,
  DailyRewardTier,
  getDailyRewardStatus,
  PlayerSaveData,
} from '../utils/storage';
import { soundFX } from '../utils/sound';

interface MainMenuProps {
  saveData: PlayerSaveData;
  onStartOrContinueGame: () => void;
  onOpenMap: () => void;
  onToggleSound: () => void;
  onResetProgress: () => void;
  onOpenDailyRewardModal: () => void;
  onClaimDailyReward: (tier: DailyRewardTier) => void;
  onEditProfile: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  saveData,
  onStartOrContinueGame,
  onOpenMap,
  onToggleSound,
  onResetProgress,
  onOpenDailyRewardModal,
  onClaimDailyReward,
  onEditProfile,
}) => {
  const [confirmRestart, setConfirmRestart] = useState(false);

  const currentWorldId = Math.ceil(
    Math.max(1, Math.min(200, saveData.highestUnlockedLevel)) / 20
  );
  const currentWorld = WORLD_BIOMES[currentWorldId - 1];

  const { canClaimToday, activeDayNumber, activeTier } =
    getDailyRewardStatus(saveData);

  const hasPlayedBefore = saveData.hasStartedGame;

  const handleRewardBarAction = () => {
    if (canClaimToday) {
      soundFX.playLevelClear(3);
      try {
        confetti({
          particleCount: 75,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // Ignore confetti errors in headless canvas
      }
      onClaimDailyReward(activeTier);
    } else {
      onOpenDailyRewardModal();
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-rose-950 via-slate-950 to-purple-950 text-white flex flex-col justify-between p-4 sm:p-6">
      {/* Clean Top Bar */}
      <header className="max-w-lg w-full mx-auto flex items-center justify-between gap-3">
        <button
          onClick={onEditProfile}
          className="min-h-[44px] px-3.5 py-1.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 flex items-center gap-2.5 cursor-pointer transition-colors"
          title="Editar Perfil do Jogador"
        >
          <div className="w-7 h-7 shrink-0 animate-fruit-bob">
            <FruitSvg
              fruitId={saveData.userProfile?.favoriteFruit || 'strawberry'}
            />
          </div>
          <div className="text-left">
            <div className="text-[10px] text-amber-300 font-bold leading-none">
              Jogador
            </div>
            <div className="text-xs font-bold text-white truncate max-w-[120px]">
              {saveData.userProfile?.name || 'Visitante'}
            </div>
          </div>
          <User className="w-3.5 h-3.5 text-slate-300 ml-0.5" />
        </button>

        <div className="flex items-center gap-2">
          <PWAInstallButton variant="header" />
          <button
            onClick={onToggleSound}
            className="min-h-[44px] min-w-[44px] rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 flex items-center justify-center text-white cursor-pointer"
            aria-label={saveData.soundEnabled ? 'Desativar som' : 'Ativar som'}
          >
            {saveData.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-amber-300" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-400" />
            )}
          </button>
        </div>
      </header>

      {/* Focused Center Game Menu */}
      <main className="max-w-md w-full mx-auto my-auto py-4 flex flex-col items-center text-center space-y-6">
        {/* Game Emblem with Bobbing Fruits */}
        <div className="flex flex-col items-center">
          <div className="flex items-end justify-center gap-3 mb-3">
            <div
              style={{ animationDelay: '0ms' }}
              className="w-14 h-14 sm:w-16 sm:h-16 animate-fruit-bob"
            >
              <FruitSvg fruitId="orange" />
            </div>
            <div
              style={{ animationDelay: '220ms' }}
              className="w-20 h-20 sm:w-24 sm:h-24 animate-fruit-bob drop-shadow-2xl"
            >
              <FruitSvg fruitId="strawberry" />
            </div>
            <div
              style={{ animationDelay: '440ms' }}
              className="w-14 h-14 sm:w-16 sm:h-16 animate-fruit-bob"
            >
              <FruitSvg fruitId="pineapple" />
            </div>
          </div>

          <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-tight text-white drop-shadow-[0_4px_16px_rgba(255,42,85,0.6)]">
            Fruta Crush{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-rose-400 to-pink-400">
              Saga
            </span>
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-rose-200/90 mt-1">
            {currentWorld.name} · Fase {saveData.highestUnlockedLevel}
          </p>
        </div>

        {/* Redesigned Beautiful Daily Reward Bar */}
        <div className="w-full rounded-3xl p-1 bg-gradient-to-r from-amber-300 via-rose-500 to-purple-500 shadow-2xl">
          <div className="w-full rounded-[20px] bg-slate-950/90 backdrop-blur-md p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5 text-left">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border-2 ${
                    canClaimToday
                      ? 'bg-gradient-to-br from-amber-400 to-rose-500 border-white text-white shadow-lg animate-pulse-glow'
                      : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                  }`}
                >
                  {canClaimToday ? (
                    <Gift className="w-5 h-5" />
                  ) : (
                    <Check className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                    <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    <span>Bônus Diário · Dia {activeDayNumber}/7</span>
                  </div>
                  <div className="font-display font-bold text-sm text-white">
                    {canClaimToday
                      ? `+${activeTier.coins} Moedas & Poder Grátis`
                      : 'Recompensa de Hoje Resgatada!'}
                  </div>
                </div>
              </div>

              <button
                onClick={handleRewardBarAction}
                className={`min-h-[42px] px-4 py-2 rounded-xl font-display font-bold text-xs shadow-lg active:scale-95 transition-transform cursor-pointer whitespace-nowrap ${
                  canClaimToday
                    ? 'bg-gradient-to-r from-amber-300 to-amber-500 text-slate-950'
                    : 'bg-white/10 hover:bg-white/15 text-amber-200 border border-white/15'
                }`}
              >
                {canClaimToday ? 'Resgatar' : 'Ver Baú'}
              </button>
            </div>

            {/* 7-Day Visual Progress Jewel Strip */}
            <div className="grid grid-cols-7 gap-1.5">
              {DAILY_REWARD_TIERS.map((tier) => {
                const isClaimed = canClaimToday
                  ? tier.day < activeDayNumber
                  : tier.day <= activeDayNumber;
                const isCurrent = canClaimToday && tier.day === activeDayNumber;
                return (
                  <button
                    key={tier.day}
                    type="button"
                    onClick={onOpenDailyRewardModal}
                    className={`h-8 rounded-xl flex flex-col items-center justify-center text-[10px] font-bold border transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-gradient-to-b from-amber-400 to-rose-500 text-slate-950 border-white scale-105 shadow'
                        : isClaimed
                        ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-300'
                        : 'bg-slate-900/90 border-white/10 text-slate-400'
                    }`}
                  >
                    <span>D{tier.day}</span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Coins & Shop Link */}
            <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-amber-300 font-bold tabular-nums">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <span>{saveData.coins} moedas</span>
              </div>
              <button
                type="button"
                onClick={onOpenDailyRewardModal}
                className="text-rose-300 hover:text-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Loja de Poderes</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Navigation Buttons: First Time vs Already Played */}
        <div className="w-full space-y-3 pt-1">
          {!hasPlayedBefore ? (
            /* First Time Player -> "Iniciar Jogo" */
            <button
              onClick={onStartOrContinueGame}
              className="w-full min-h-[58px] px-8 py-4 rounded-2xl bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 hover:opacity-95 text-white font-display font-bold text-xl shadow-xl shadow-rose-950/60 border-2 border-white flex items-center justify-center gap-3 active:scale-95 transition-transform cursor-pointer"
            >
              <Play className="w-6 h-6 fill-current" />
              <span>Iniciar Jogo</span>
            </button>
          ) : (
            /* Returning Player -> "Continuar Jogo" + "Reiniciar" */
            <div className="space-y-2.5">
              <button
                onClick={onStartOrContinueGame}
                className="w-full min-h-[58px] px-8 py-4 rounded-2xl bg-gradient-to-r from-rose-500 via-amber-500 to-pink-500 hover:opacity-95 text-white font-display font-bold text-xl shadow-xl shadow-rose-950/60 border-2 border-white flex items-center justify-center gap-3 active:scale-95 transition-transform cursor-pointer"
              >
                <Play className="w-6 h-6 fill-current" />
                <span>
                  Continuar Jogo (Fase {saveData.highestUnlockedLevel})
                </span>
              </button>

              {!confirmRestart ? (
                <button
                  onClick={() => setConfirmRestart(true)}
                  className="w-full min-h-[48px] px-6 py-2.5 rounded-2xl bg-slate-900/85 hover:bg-slate-800 border border-white/20 text-slate-200 font-display font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-rose-400" />
                  <span>Reiniciar Jogo</span>
                </button>
              ) : (
                <div className="p-3 rounded-2xl bg-slate-900/95 border border-rose-400/50 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-rose-200">
                    Voltar para a Fase 1?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        onResetProgress();
                        setConfirmRestart(false);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer"
                    >
                      Sim, Reiniciar
                    </button>
                    <button
                      onClick={() => setConfirmRestart(false)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mapa Button */}
          <button
            onClick={onOpenMap}
            className="w-full min-h-[54px] px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border-2 border-white/25 text-white font-display font-bold text-base flex items-center justify-center gap-2.5 active:scale-95 transition-transform cursor-pointer"
          >
            <MapIcon className="w-5 h-5 text-amber-300" />
            <span>Mapa</span>
          </button>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="max-w-md w-full mx-auto text-center text-[11px] text-slate-400 py-1">
        Fruta Crush Saga · Funciona Offline
      </footer>
    </div>
  );
};
