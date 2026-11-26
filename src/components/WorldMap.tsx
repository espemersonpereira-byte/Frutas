import React, { useState } from 'react';
import {
  Star,
  Lock,
  Play,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Gift,
  Coins,
  Clock,
  X,
} from 'lucide-react';
import {
  ALL_200_LEVELS,
  LevelConfig,
  WORLD_BIOMES,
} from '../data/levels';
import { FRUIT_MAP } from '../data/fruits';
import { FruitSvg } from './FruitSvg';
import { getDailyRewardStatus, PlayerSaveData } from '../utils/storage';

interface WorldMapProps {
  saveData: PlayerSaveData;
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
  onOpenDailyRewardModal: () => void;
}

export const WorldMap: React.FC<WorldMapProps> = ({
  saveData,
  onSelectLevel,
  onBack,
  onOpenDailyRewardModal,
}) => {
  const currentWorldIndex = Math.min(
    9,
    Math.max(0, Math.ceil(saveData.highestUnlockedLevel / 20) - 1)
  );
  const [selectedWorldId, setSelectedWorldId] = useState<number>(
    currentWorldIndex + 1
  );
  const [previewLevel, setPreviewLevel] = useState<LevelConfig | null>(null);

  const activeBiome = WORLD_BIOMES[selectedWorldId - 1];
  const worldLevels = ALL_200_LEVELS.filter(
    (lvl) => lvl.worldId === selectedWorldId
  );

  const totalStarsEarned = Object.values(saveData.levels).reduce(
    (sum, item) => sum + (item?.stars || 0),
    0
  );

  const { canClaimToday, activeDayNumber } = getDailyRewardStatus(saveData);

  // Strict campaign progression: levels unlock only as the player clears previous phases
  const isLevelPlayable = (levelId: number) =>
    levelId <= saveData.highestUnlockedLevel;

  const getNodeHorizontalPercent = (idx: number) => {
    const pattern = [50, 72, 80, 62, 36, 20, 30, 56];
    return pattern[idx % pattern.length];
  };

  const formatMinutesSeconds = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-b ${activeBiome.bgGradient} text-white flex flex-col`}
    >
      {/* Top Map Navigation Header */}
      <div className="sticky top-0 z-30 backdrop-blur-md bg-slate-950/80 border-b border-white/10 px-4 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>
            <div>
              <h1 className="font-display font-bold text-base sm:text-lg leading-tight text-white">
                {activeBiome.name}
              </h1>
              <p className="text-xs text-slate-300">
                Fase Atual: {saveData.highestUnlockedLevel} · {totalStarsEarned}{' '}
                Estrelas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenDailyRewardModal}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                canClaimToday
                  ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 border-white shadow-lg'
                  : 'bg-white/10 hover:bg-white/15 text-amber-300 border-white/15'
              }`}
              title="Recompensa Diária e Loja de Poderes"
            >
              <Gift className="w-4 h-4 shrink-0" />
              <span>
                {canClaimToday
                  ? `Resgatar Dia ${activeDayNumber}`
                  : 'Bônus Diário'}
              </span>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/25 text-white tabular-nums">
                <Coins className="w-3 h-3 text-amber-300" />
                {saveData.coins}
              </span>
            </button>
          </div>
        </div>

        {/* Clean World Biome Selector Carousel (Only World Name, no M1/M2 or level counts) */}
        <div className="max-w-6xl mx-auto mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {WORLD_BIOMES.map((biome) => {
            const isSelected = biome.id === selectedWorldId;
            const worldUnlocked =
              saveData.highestUnlockedLevel >= biome.levelRange[0];

            return (
              <button
                key={biome.id}
                onClick={() => setSelectedWorldId(biome.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 shrink-0 transition-all cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-white text-slate-950 shadow-md scale-[1.02]'
                    : worldUnlocked
                    ? 'bg-slate-900/75 text-slate-200 hover:bg-slate-800 border border-white/10'
                    : 'bg-slate-950/55 text-slate-400 border border-white/5'
                }`}
              >
                <div className="w-5 h-5 shrink-0 animate-fruit-bob">
                  <FruitSvg fruitId={biome.signatureFruit} />
                </div>
                <span>{biome.name}</span>
                {!worldUnlocked && (
                  <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Layout */}
      <div className="max-w-6xl w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-6">
        {/* Left Column: Fruit-Themed World Banner & Quick Grid */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div
            className={`rounded-3xl p-6 border backdrop-blur-md shadow-2xl ${activeBiome.cardBg}`}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-amber-300">
                  {activeBiome.themeLabel}
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">
                  {activeBiome.name}
                </h2>
                <p className="text-sm text-slate-200 mt-1">
                  {activeBiome.subtitle}
                </p>
              </div>
              <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 animate-fruit-bob">
                <FruitSvg fruitId={activeBiome.signatureFruit} />
              </div>
            </div>

            {/* World Navigation Prev / Next */}
            <div className="mt-5 flex items-center justify-between gap-2 pt-4 border-t border-white/15">
              <button
                onClick={() =>
                  setSelectedWorldId((prev) => (prev > 1 ? prev - 1 : 10))
                }
                className="min-h-[44px] px-4 py-2 rounded-xl bg-black/30 hover:bg-black/45 border border-white/15 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Mundo Anterior</span>
              </button>

              <button
                onClick={() =>
                  setSelectedWorldId((prev) => (prev < 10 ? prev + 1 : 1))
                }
                className="min-h-[44px] px-4 py-2 rounded-xl bg-black/30 hover:bg-black/45 border border-white/15 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>Próximo Mundo</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Play Current Level Card */}
          <div className="rounded-3xl p-5 bg-slate-900/75 border border-white/10 backdrop-blur-md flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 shrink-0 animate-fruit-bob">
                <FruitSvg
                  fruitId={
                    WORLD_BIOMES[
                      Math.ceil(saveData.highestUnlockedLevel / 20) - 1
                    ].signatureFruit
                  }
                />
              </div>
              <div>
                <div className="text-xs text-slate-300">Fase Atual</div>
                <div className="text-base font-display font-bold text-white mt-0.5">
                  Fase {saveData.highestUnlockedLevel} —{' '}
                  {ALL_200_LEVELS[saveData.highestUnlockedLevel - 1]?.title}
                </div>
              </div>
            </div>
            <button
              onClick={() => onSelectLevel(saveData.highestUnlockedLevel)}
              className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-white font-display font-bold text-sm shadow-lg flex items-center gap-2 active:scale-95 transition-transform cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Jogar</span>
            </button>
          </div>

          {/* Quick Grid of Levels in this World */}
          <div className="rounded-3xl p-5 bg-slate-900/65 border border-white/10 backdrop-blur-md">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-bold text-sm text-white">
                Fases de {activeBiome.name}
              </h3>
              <span className="text-xs text-slate-300">
                Desbloqueie vencendo cada fase
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {worldLevels.map((lvl) => {
                const unlocked = isLevelPlayable(lvl.id);
                const progress = saveData.levels[lvl.id];
                const stars = progress?.stars || 0;
                const isCurrent = lvl.id === saveData.highestUnlockedLevel;

                return (
                  <button
                    key={lvl.id}
                    onClick={() => setPreviewLevel(lvl)}
                    className={`min-h-[54px] rounded-2xl p-1.5 flex flex-col items-center justify-center border transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-gradient-to-b from-amber-400 to-rose-500 text-white border-white shadow-lg scale-105'
                        : unlocked
                        ? 'bg-slate-800/90 hover:bg-slate-700 text-white border-white/15'
                        : 'bg-slate-950/60 text-slate-500 border-white/5'
                    }`}
                  >
                    <span className="font-display font-bold text-sm tabular-nums">
                      {lvl.id}
                    </span>
                    {unlocked ? (
                      <div className="flex items-center gap-0.5 mt-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-2.5 h-2.5 ${
                              s <= stars
                                ? 'text-amber-300 fill-amber-300'
                                : 'text-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                    ) : (
                      <Lock className="w-3 h-3 text-slate-600 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Winding Fruit-Themed Trail */}
        <div className="lg:col-span-7">
          <div
            className={`relative rounded-3xl border backdrop-blur-md p-6 overflow-hidden shadow-2xl ${activeBiome.boardBorder}`}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 shrink-0 animate-fruit-bob">
                  <FruitSvg fruitId={activeBiome.signatureFruit} />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-white">
                    Trilha de {activeBiome.name}
                  </h3>
                  <p className="text-xs text-slate-300">
                    {activeBiome.themeLabel} · Passe de fase para avançar no
                    mapa
                  </p>
                </div>
              </div>
            </div>

            {/* Winding Saga Nodes Stack */}
            <div className="relative py-4 space-y-6">
              {worldLevels.map((lvl, index) => {
                const unlocked = isLevelPlayable(lvl.id);
                const progress = saveData.levels[lvl.id];
                const stars = progress?.stars || 0;
                const isCurrent = lvl.id === saveData.highestUnlockedLevel;
                const isBoss = lvl.id % 20 === 0;
                const leftPct = getNodeHorizontalPercent(index);
                const nextLeftPct =
                  index < worldLevels.length - 1
                    ? getNodeHorizontalPercent(index + 1)
                    : leftPct;

                return (
                  <div key={lvl.id} className="relative h-24 flex items-center">
                    {/* Decorative themed fruit along the trail */}
                    {index % 3 === 0 && (
                      <div
                        style={{
                          left: leftPct > 50 ? '14%' : '84%',
                          animationDelay: `${index * 150}ms`,
                        }}
                        className="absolute w-9 h-9 opacity-35 pointer-events-none animate-fruit-bob"
                      >
                        <FruitSvg fruitId={activeBiome.signatureFruit} />
                      </div>
                    )}

                    {/* Connecting Dotted Saga Trail Line */}
                    {index < worldLevels.length - 1 && (
                      <svg
                        className="absolute top-12 left-0 w-full h-24 pointer-events-none z-0"
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                      >
                        <path
                          d={`M ${leftPct} 0 C ${leftPct} 50, ${nextLeftPct} 50, ${nextLeftPct} 100`}
                          fill="none"
                          stroke={unlocked ? activeBiome.pathColor : '#334155'}
                          strokeWidth="2.5"
                          strokeDasharray="6 6"
                          strokeOpacity={unlocked ? '0.85' : '0.45'}
                        />
                      </svg>
                    )}

                    {/* Level Node Button */}
                    <div
                      style={{ left: `${leftPct}%` }}
                      className="absolute -translate-x-1/2 z-10 flex flex-col items-center"
                    >
                      <button
                        onClick={() => setPreviewLevel(lvl)}
                        className={`relative group min-w-[68px] min-h-[68px] rounded-3xl flex flex-col items-center justify-center border-4 transition-transform active:scale-95 cursor-pointer shadow-xl ${
                          isCurrent
                            ? 'bg-gradient-to-b from-amber-400 via-rose-500 to-pink-600 border-white animate-pulse-glow'
                            : unlocked
                            ? isBoss
                              ? 'bg-gradient-to-b from-fuchsia-500 to-purple-800 border-amber-300'
                              : 'bg-gradient-to-b from-rose-500 to-red-700 border-rose-200 hover:scale-105'
                            : 'bg-slate-800/95 border-slate-600 text-slate-400'
                        }`}
                      >
                        {isBoss && (
                          <span className="absolute -top-3 px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 font-bold text-[10px] shadow">
                            REI
                          </span>
                        )}

                        <span className="font-display font-bold text-xl text-white tabular-nums">
                          {lvl.id}
                        </span>

                        {unlocked ? (
                          <div className="flex items-center gap-0.5 mt-0.5">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`w-3.5 h-3.5 ${
                                  s <= stars
                                    ? 'text-amber-300 fill-amber-300'
                                    : 'text-black/40 fill-black/20'
                                }`}
                              />
                            ))}
                          </div>
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-slate-400 mt-0.5" />
                        )}
                      </button>

                      {/* Level Unique Name Caption */}
                      <button
                        onClick={() => setPreviewLevel(lvl)}
                        className="mt-1.5 px-2.5 py-1 rounded-xl bg-slate-900/90 border border-white/10 text-[11px] font-semibold text-slate-200 whitespace-nowrap shadow cursor-pointer hover:text-white"
                      >
                        {lvl.title}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Level Briefing Modal */}
      {previewLevel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-rose-400/40 p-6 shadow-2xl text-white relative">
            <button
              onClick={() => setPreviewLevel(null)}
              className="absolute top-4 right-4 w-11 h-11 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 cursor-pointer"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 shrink-0 animate-fruit-bob">
                <FruitSvg fruitId={activeBiome.signatureFruit} />
              </div>
              <div>
                <div className="text-xs font-bold text-amber-300">
                  Fase {previewLevel.id} · {activeBiome.name}
                </div>
                <h3 className="text-xl sm:text-2xl font-display font-bold text-white">
                  {previewLevel.title}
                </h3>
              </div>
            </div>

            <p className="text-xs text-slate-300 mt-2">
              {previewLevel.subtitle}
            </p>

            {/* Level Info Strip: Moves & Normal Timer */}
            <div className="mt-4 p-3.5 rounded-2xl bg-slate-950/75 border border-white/10 flex items-center justify-between gap-3 text-xs">
              <div>
                <span className="text-slate-400">Jogadas:</span>{' '}
                <strong className="text-white">{previewLevel.moves}</strong>
              </div>
              <div className="flex items-center gap-1 text-amber-300 font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  Tempo: {formatMinutesSeconds(previewLevel.timeLimitSeconds)}
                </span>
              </div>
              <div>
                <span className="text-slate-400">Tabuleiro:</span>{' '}
                <strong className="text-white">
                  {previewLevel.rows}×{previewLevel.cols}
                </strong>
              </div>
            </div>

            {/* Mission Targets */}
            <div className="mt-4">
              <div className="text-xs font-bold text-slate-300 mb-2">
                Objetivos da Fase:
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {previewLevel.fruitGoals.map((goal) => (
                  <div
                    key={goal.fruitId}
                    className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-800 border border-white/10"
                  >
                    <div className="w-7 h-7 animate-fruit-bob">
                      <FruitSvg fruitId={goal.fruitId} />
                    </div>
                    <div className="text-xs font-bold text-white tabular-nums">
                      {goal.count}× {FRUIT_MAP[goal.fruitId].name}
                    </div>
                  </div>
                ))}

                {previewLevel.totalJellyCount > 0 && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-pink-500/20 border border-pink-400/40 text-xs font-bold text-pink-200">
                    <Sparkles className="w-4 h-4 text-pink-400" />
                    <span>{previewLevel.totalJellyCount} Gelatinas</span>
                  </div>
                )}

                {previewLevel.totalIceCount > 0 && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-sky-500/20 border border-sky-400/40 text-xs font-bold text-sky-200">
                    <span>❄️ {previewLevel.totalIceCount} Gelos</span>
                  </div>
                )}

                {previewLevel.totalCrateCount > 0 && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-xs font-bold text-amber-200">
                    <span>📦 {previewLevel.totalCrateCount} Caixotes</span>
                  </div>
                )}
              </div>
            </div>

            {/* Start Level CTA or Locked Message */}
            {isLevelPlayable(previewLevel.id) ? (
              <button
                onClick={() => {
                  const id = previewLevel.id;
                  setPreviewLevel(null);
                  onSelectLevel(id);
                }}
                className="mt-6 w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 hover:opacity-95 text-white font-display font-bold text-base shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-transform cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Jogar Fase {previewLevel.id}</span>
              </button>
            ) : (
              <div className="mt-6 p-4 rounded-2xl bg-slate-800/90 border border-white/10 text-center space-y-2">
                <div className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-amber-300">
                  <Lock className="w-4 h-4" />
                  <span>Fase Bloqueada</span>
                </div>
                <p className="text-xs text-slate-300">
                  Complete a <strong>Fase {saveData.highestUnlockedLevel}</strong>{' '}
                  para avançar e desbloquear novas fases no mapa!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
