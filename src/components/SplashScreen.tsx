import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { FRUIT_MAP, FruitId } from '../data/fruits';
import { FruitSvg } from './FruitSvg';
import { soundFX } from '../utils/sound';

interface SplashScreenProps {
  onFinish: () => void;
}

const SPLASH_FRUITS: {
  id: FruitId;
  startX: number;
  startY: number;
  burstX: number;
  burstY: number;
  rot: number;
}[] = [
  { id: 'strawberry', startX: -140, startY: -150, burstX: -130, burstY: -120, rot: -25 },
  { id: 'orange', startX: 145, startY: -140, burstX: 135, burstY: -115, rot: 30 },
  { id: 'banana', startX: -165, startY: 20, burstX: -150, burstY: 15, rot: -40 },
  { id: 'watermelon', startX: 165, startY: 25, burstX: 150, burstY: 20, rot: 35 },
  { id: 'grape', startX: -130, startY: 155, burstX: -115, burstY: 130, rot: -20 },
  { id: 'pineapple', startX: 130, startY: 155, burstX: 120, burstY: 130, rot: 25 },
  { id: 'cherry', startX: 0, startY: -175, burstX: 0, burstY: -145, rot: 15 },
  { id: 'dragonfruit', startX: 0, startY: 175, burstX: 0, burstY: 145, rot: -15 },
];

const JUICE_PARTICLES = Array.from({ length: 24 }, (_, idx) => {
  const angle = (idx / 24) * Math.PI * 2;
  const dist = 90 + (idx % 3) * 48;
  const colors = [
    '#ff2a55',
    '#ff7b00',
    '#facc15',
    '#a855f7',
    '#10b981',
    '#ec4899',
    '#fef08a',
  ];
  return {
    dx: Math.round(Math.cos(angle) * dist),
    dy: Math.round(Math.sin(angle) * dist),
    size: 10 + (idx % 4) * 4,
    color: colors[idx % colors.length],
  };
});

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  // 'CONVERGE' -> 'EXPLODE' -> 'REVEAL'
  const [phase, setPhase] = useState<'CONVERGE' | 'EXPLODE' | 'REVEAL'>('CONVERGE');

  useEffect(() => {
    const t1 = setTimeout(() => {
      setPhase('EXPLODE');
      soundFX.playFruitExplosion(3, true);
    }, 1150);

    const t2 = setTimeout(() => {
      setPhase('REVEAL');
      soundFX.playLevelClear(3);
    }, 1750);

    const t3 = setTimeout(() => {
      onFinish();
    }, 3900);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onFinish]);

  return (
    <div
      onClick={onFinish}
      className="fixed inset-0 z-50 bg-gradient-to-b from-rose-950 via-slate-950 to-purple-950 flex flex-col items-center justify-center p-6 overflow-hidden cursor-pointer select-none"
    >
      <style>{`
        @keyframes splashConverge {
          0% {
            transform: translate(var(--sx), var(--sy)) scale(0.2) rotate(-90deg);
            opacity: 0;
          }
          50% {
            transform: translate(calc(var(--sx) * 0.45), calc(var(--sy) * 0.45)) scale(1.15) rotate(12deg);
            opacity: 1;
          }
          100% {
            transform: translate(0px, 0px) scale(0.85) rotate(0deg);
            opacity: 1;
          }
        }
        @keyframes splashJuiceDrop {
          0% {
            transform: translate(0px, 0px) scale(1.4);
            opacity: 1;
          }
          100% {
            transform: translate(var(--dx), var(--dy)) scale(0.2);
            opacity: 0;
          }
        }
        @keyframes splashTitlePop {
          0% {
            transform: scale(0.25);
            opacity: 0;
          }
          65% {
            transform: scale(1.08);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>

      {/* Center Stage Container */}
      <div className="relative w-80 h-80 sm:w-96 sm:h-96 flex items-center justify-center">
        {/* PHASE 1: Fruits Appearing and Converging to the Center */}
        {phase === 'CONVERGE' &&
          SPLASH_FRUITS.map((f, i) => (
            <div
              key={f.id}
              style={
                {
                  '--sx': `${f.startX}px`,
                  '--sy': `${f.startY}px`,
                  animation: `splashConverge 1.15s cubic-bezier(0.16, 1, 0.3, 1) ${
                    i * 45
                  }ms forwards`,
                } as React.CSSProperties
              }
              className="absolute w-20 h-20 sm:w-24 sm:h-24 drop-shadow-2xl"
            >
              <FruitSvg fruitId={f.id} />
            </div>
          ))}

        {/* PHASE 2: Big Juicy Fruit Explosion */}
        {(phase === 'EXPLODE' || phase === 'REVEAL') && (
          <>
            {/* Expanding Shockwave Rings */}
            <div className="absolute w-56 h-56 rounded-full border-8 border-amber-300/80 animate-ping opacity-40" />
            <div className="absolute w-72 h-72 rounded-full bg-gradient-to-r from-rose-500/30 via-amber-400/30 to-fuchsia-500/30 blur-2xl animate-pulse" />

            {/* 24 Flying Juice Splatters */}
            {JUICE_PARTICLES.map((p, idx) => (
              <span
                key={idx}
                style={
                  {
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    backgroundColor: p.color,
                    boxShadow: `0 0 14px ${p.color}`,
                    '--dx': `${p.dx}px`,
                    '--dy': `${p.dy}px`,
                    animation:
                      'splashJuiceDrop 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                  } as React.CSSProperties
                }
                className="absolute rounded-full border border-white/80"
              />
            ))}
          </>
        )}

        {/* PHASE 3: Game Title & Orbiting Fruits Emerge from the Explosion */}
        {phase === 'REVEAL' && (
          <div
            style={{
              animation: 'splashTitlePop 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}
            className="relative z-20 flex flex-col items-center text-center"
          >
            {/* Orbiting Crown of Fruits */}
            {SPLASH_FRUITS.map((f) => (
              <div
                key={f.id}
                style={{
                  transform: `translate(${f.burstX}px, ${f.burstY}px) rotate(${f.rot}deg)`,
                }}
                className="absolute w-12 h-12 sm:w-14 sm:h-14 transition-transform duration-500 pointer-events-none"
                title={FRUIT_MAP[f.id].name}
              >
                <div className="w-full h-full animate-fruit-bob">
                  <FruitSvg fruitId={f.id} />
                </div>
              </div>
            ))}

            <img
              src="/icon.svg"
              alt="Fruta Crush Saga"
              referrerPolicy="no-referrer"
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl shadow-2xl border-4 border-amber-300 mb-3"
            />

            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 mb-1">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>EXPLOSÃO DE FRUTAS</span>
            </div>

            <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-tight text-white drop-shadow-[0_6px_20px_rgba(255,42,85,0.8)]">
              Fruta Crush
              <span className="block text-2xl sm:text-3xl text-amber-300 mt-0.5">
                Saga
              </span>
            </h1>
          </div>
        )}
      </div>

      {/* Bottom Prompt */}
      <div className="mt-10 text-xs font-bold text-rose-200/80 tracking-wide animate-pulse">
        Toque em qualquer lugar para continuar
      </div>
    </div>
  );
};
