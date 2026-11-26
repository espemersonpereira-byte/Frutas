import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Gift,
  Coins,
  Hammer,
  Shuffle,
  PlusCircle,
  Crosshair,
  Check,
  Sparkles,
  Flame,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  DAILY_REWARD_TIERS,
  DailyRewardTier,
  getDailyRewardStatus,
  PlayerSaveData,
} from '../utils/storage';
import { soundFX } from '../utils/sound';

interface DailyRewardModalProps {
  saveData: PlayerSaveData;
  isOpen: boolean;
  onClose: () => void;
  onClaimDailyReward: (tier: DailyRewardTier) => void;
  onBuyBoosterWithCoins: (
    boosterType: 'hammer' | 'shuffle' | 'extraMoves' | 'rowBlast',
    cost: number
  ) => boolean;
}

const BOOSTER_LABELS: Record<
  keyof DailyRewardTier['boosters'],
  { label: string; icon: React.ReactNode }
> = {
  hammer: {
    label: 'Martelo',
    icon: <Hammer className="w-3.5 h-3.5 text-rose-400 shrink-0" />,
  },
  shuffle: {
    label: 'Misturar',
    icon: <Shuffle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
  },
  extraMoves: {
    label: '+5 Jogadas',
    icon: <PlusCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />,
  },
  rowBlast: {
    label: 'Raio Cruz',
    icon: <Crosshair className="w-3.5 h-3.5 text-sky-400 shrink-0" />,
  },
};

export const DailyRewardModal: React.FC<DailyRewardModalProps> = ({
  saveData,
  isOpen,
  onClose,
  onClaimDailyReward,
  onBuyBoosterWithCoins,
}) => {
  const [justClaimedTier, setJustClaimedTier] =
    useState<DailyRewardTier | null>(null);
  const [shopFeedback, setShopFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const { canClaimToday, effectiveStreak, activeDayNumber, activeTier } =
    getDailyRewardStatus(saveData);

  const handleClaim = () => {
    if (!canClaimToday) return;
    soundFX.playVictory();
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // Ignore confetti issues in non-canvas environments
    }
    setJustClaimedTier(activeTier);
    onClaimDailyReward(activeTier);
  };

  const handleBuy = (
    type: 'hammer' | 'shuffle' | 'extraMoves' | 'rowBlast',
    cost: number,
    name: string
  ) => {
    const ok = onBuyBoosterWithCoins(type, cost);
    if (ok) {
      soundFX.playSwap();
      setShopFeedback(`+1 ${name} adicionado ao seu inventário!`);
      setTimeout(() => setShopFeedback(null), 2400);
    } else {
      soundFX.playInvalidSwap();
      setShopFeedback('Moedas insuficientes! Continue jogando ou resgate seu bônus.');
      setTimeout(() => setShopFeedback(null), 2400);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-3xl bg-slate-900 border-2 border-amber-400/50 p-5 sm:p-6 shadow-2xl text-white relative my-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-11 h-11 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 cursor-pointer"
          aria-label="Fechar Recompensas Diárias"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pr-12">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center shadow-lg border border-white/50 shrink-0">
              <Gift className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>
                  Sequência Atual: {saveData.dailyReward.streak}{' '}
                  {saveData.dailyReward.streak === 1 ? 'dia seguido' : 'dias seguidos'}
                </span>
              </div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-white">
                Recompensas Diárias de Login
              </h2>
            </div>
          </div>

          {/* Current Coin Balance */}
          <div className="px-3.5 py-2 rounded-2xl bg-slate-950/90 border border-amber-400/30 flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="font-display font-bold text-base text-amber-300 tabular-nums">
              {saveData.coins.toLocaleString('pt-BR')}
            </span>
            <span className="text-xs text-slate-400">moedas</span>
          </div>
        </div>

        {/* Just Claimed Celebration Banner */}
        {justClaimedTier && (
          <div className="mt-4 p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-between gap-3 text-emerald-200 text-xs sm:text-sm font-bold">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-300 shrink-0" />
              <span>
                Bônus do Dia {justClaimedTier.day} resgatado! Você ganhou +
                {justClaimedTier.coins} moedas e poderes grátis!
              </span>
            </div>
            <Check className="w-5 h-5 text-emerald-400 shrink-0" />
          </div>
        )}

        {/* 7-Day Streak Grid */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {DAILY_REWARD_TIERS.map((tier) => {
            const isPastClaimed = canClaimToday
              ? tier.day < activeDayNumber
              : tier.day <= activeDayNumber;
            const isTodayTarget = canClaimToday && tier.day === activeDayNumber;
            const isDay7 = tier.day === 7;

            return (
              <div
                key={tier.day}
                className={`rounded-2xl p-3 border flex flex-col justify-between transition-all ${
                  isDay7 ? 'col-span-2 sm:col-span-2' : ''
                } ${
                  isTodayTarget
                    ? 'bg-gradient-to-b from-amber-500/25 via-rose-500/20 to-slate-900 border-2 border-amber-300 shadow-lg shadow-amber-500/15'
                    : isPastClaimed
                    ? 'bg-emerald-950/40 border-emerald-500/30 opacity-85'
                    : 'bg-slate-950/65 border-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`text-xs font-bold ${
                      isTodayTarget
                        ? 'text-amber-300'
                        : isPastClaimed
                        ? 'text-emerald-300'
                        : 'text-slate-400'
                    }`}
                  >
                    Dia {tier.day} {isDay7 ? '· Super Baú' : ''}
                  </span>
                  {isPastClaimed && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                      <Check className="w-3.5 h-3.5" />
                      Resgatado
                    </span>
                  )}
                  {isTodayTarget && (
                    <span className="text-[11px] font-bold text-amber-300">
                      Disponível!
                    </span>
                  )}
                </div>

                <div className="my-2">
                  <div className="font-display font-bold text-sm text-white">
                    {tier.title}
                  </div>
                  <div className="flex items-center gap-1.5 text-amber-300 font-bold text-xs mt-1 tabular-nums">
                    <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>+{tier.coins} Moedas</span>
                  </div>
                </div>

                {/* Boosters included in this day's package */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-white/10">
                  {(
                    Object.keys(tier.boosters) as Array<
                      keyof DailyRewardTier['boosters']
                    >
                  ).map((bKey) => {
                    const amount = tier.boosters[bKey];
                    if (!amount) return null;
                    const meta = BOOSTER_LABELS[bKey];
                    return (
                      <div
                        key={bKey}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-200 bg-slate-900/90 px-2 py-0.5 rounded-lg border border-white/10"
                      >
                        {meta.icon}
                        <span className="tabular-nums">
                          +{amount} {meta.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Primary Claim Action Tile */}
          <div className="col-span-2 sm:col-span-1 rounded-2xl p-3 bg-slate-950/80 border border-white/15 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold text-slate-400">
                Status de Hoje
              </div>
              <div className="font-display font-bold text-sm text-white mt-1">
                {canClaimToday
                  ? `Pronto para resgatar o Dia ${activeDayNumber}!`
                  : 'Recompensa de hoje concluída!'}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {canClaimToday
                  ? 'Resgate agora para manter sua sequência diária.'
                  : 'Volte amanhã para destravar o próximo prêmio da sequência!'}
              </p>
            </div>

            {canClaimToday ? (
              <button
                onClick={handleClaim}
                className="mt-3 w-full min-h-[46px] rounded-xl bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 hover:opacity-95 text-white font-display font-bold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
              >
                <Gift className="w-4 h-4 shrink-0" />
                <span>Resgatar Dia {activeDayNumber}</span>
              </button>
            ) : (
              <div className="mt-3 w-full min-h-[44px] rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>Resgatado Hoje</span>
              </div>
            )}
          </div>
        </div>

        {/* Booster Coin Exchange Shop */}
        <div className="mt-5 pt-4 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-amber-300" />
              <h3 className="font-display font-bold text-sm sm:text-base text-white">
                Trocar Moedas por Poderes Extras
              </h3>
            </div>
            {shopFeedback && (
              <span className="text-xs font-bold text-amber-300">
                {shopFeedback}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              {
                type: 'hammer' as const,
                name: 'Martelo de Suco',
                desc: 'Explode 1 peça',
                cost: 80,
                count: saveData.boosters.hammer,
                icon: <Hammer className="w-4 h-4 text-rose-400" />,
              },
              {
                type: 'shuffle' as const,
                name: 'Misturar Tudo',
                desc: 'Reorganiza tabuleiro',
                cost: 70,
                count: saveData.boosters.shuffle,
                icon: <Shuffle className="w-4 h-4 text-emerald-400" />,
              },
              {
                type: 'rowBlast' as const,
                name: 'Raio Cruzado',
                desc: 'Explode linha e coluna',
                cost: 110,
                count: saveData.boosters.rowBlast,
                icon: <Crosshair className="w-4 h-4 text-sky-400" />,
              },
              {
                type: 'extraMoves' as const,
                name: '+5 Jogadas',
                desc: 'Mais 5 movimentos',
                cost: 120,
                count: saveData.boosters.extraMoves,
                icon: <PlusCircle className="w-4 h-4 text-amber-400" />,
              },
            ].map((item) => {
              const canAfford = saveData.coins >= item.cost;
              return (
                <div
                  key={item.type}
                  className="rounded-2xl bg-slate-950/75 border border-white/10 p-3 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      {item.icon}
                      <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                        Você tem: {item.count}
                      </span>
                    </div>
                    <div className="font-display font-bold text-xs text-white mt-1.5">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-slate-400">{item.desc}</div>
                  </div>

                  <button
                    onClick={() => handleBuy(item.type, item.cost, item.name)}
                    disabled={!canAfford}
                    className={`mt-2.5 w-full min-h-[38px] rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-all cursor-pointer ${
                      canAfford
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span className="tabular-nums">{item.cost}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
