import React from 'react';
import { FRUIT_MAP, FruitId } from '../data/fruits';

export interface CellExplosionEvent {
  id: string;
  row: number;
  col: number;
  fruitId: FruitId;
  isSpecial?: boolean;
  beamType?: 'horizontal' | 'vertical' | 'cross' | 'bomb';
  scoreText?: string;
}

interface ExplosionLayerProps {
  explosions: CellExplosionEvent[];
  rows: number;
  cols: number;
  comboBanner: string | null;
}

const PARTICLE_VECTORS = [
  { dx: -44, dy: -46, size: 11, rot: -45, isSeed: false },
  { dx: 46, dy: -42, size: 10, rot: 35, isSeed: false },
  { dx: -52, dy: 14, size: 9, rot: -90, isSeed: true },
  { dx: 52, dy: 18, size: 11, rot: 80, isSeed: false },
  { dx: -32, dy: 48, size: 10, rot: -130, isSeed: false },
  { dx: 36, dy: 48, size: 9, rot: 140, isSeed: true },
  { dx: 0, dy: -56, size: 12, rot: 0, isSeed: false },
  { dx: 0, dy: 54, size: 8, rot: 180, isSeed: true },
  { dx: -24, dy: -26, size: 13, rot: -20, isSeed: false },
  { dx: 26, dy: -22, size: 12, rot: 25, isSeed: false },
  { dx: -26, dy: 26, size: 8, rot: -60, isSeed: true },
  { dx: 28, dy: 24, size: 11, rot: 65, isSeed: false },
];

export const ExplosionLayer: React.FC<ExplosionLayerProps> = ({
  explosions,
  rows,
  cols,
  comboBanner,
}) => {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      <style>{`
        @keyframes fruitSplashRing {
          0% { transform: translate(-50%, -50%) scale(0.2); opacity: 1; }
          70% { opacity: 0.85; }
          100% { transform: translate(-50%, -50%) scale(2.35); opacity: 0; }
        }
        @keyframes fruitParticleBurst {
          0% { transform: translate(-50%, -50%) translate(0px, 0px) scale(1.25); opacity: 1; }
          75% { opacity: 0.95; }
          100% { transform: translate(-50%, -50%) translate(var(--tx), var(--ty)) scale(0.15) rotate(var(--rot)); opacity: 0; }
        }
        @keyframes scoreFloatUp {
          0% { transform: translate(-50%, -50%) scale(0.6); opacity: 0; }
          25% { transform: translate(-50%, -85%) scale(1.15); opacity: 1; }
          100% { transform: translate(-50%, -155%) scale(0.95); opacity: 0; }
        }
        @keyframes beamFlash {
          0% { transform: scaleY(0.2); opacity: 1; }
          50% { transform: scaleY(1.4); opacity: 0.95; }
          100% { transform: scaleY(0.1); opacity: 0; }
        }
        @keyframes beamFlashV {
          0% { transform: scaleX(0.2); opacity: 1; }
          50% { transform: scaleX(1.4); opacity: 0.95; }
          100% { transform: scaleX(0.1); opacity: 0; }
        }
      `}</style>

      {explosions.map((exp) => {
        const fruit = FRUIT_MAP[exp.fruitId];
        const leftPct = ((exp.col + 0.5) / cols) * 100;
        const topPct = ((exp.row + 0.5) / rows) * 100;

        return (
          <React.Fragment key={exp.id}>
            {/* Full Row / Column Laser Beam for Striped Fruits */}
            {(exp.beamType === 'horizontal' || exp.beamType === 'cross') && (
              <div
                style={{
                  top: `${topPct}%`,
                  background: `linear-gradient(90deg, transparent, ${fruit.juiceColor}, #ffffff, ${fruit.juiceColor}, transparent)`,
                  boxShadow: `0 0 24px ${fruit.juiceColor}`,
                  animation: 'beamFlash 0.45s ease-out forwards',
                }}
                className="absolute left-0 right-0 h-6 -mt-3 z-30 rounded-full"
              />
            )}
            {(exp.beamType === 'vertical' || exp.beamType === 'cross') && (
              <div
                style={{
                  left: `${leftPct}%`,
                  background: `linear-gradient(180deg, transparent, ${fruit.juiceColor}, #ffffff, ${fruit.juiceColor}, transparent)`,
                  boxShadow: `0 0 24px ${fruit.juiceColor}`,
                  animation: 'beamFlashV 0.45s ease-out forwards',
                }}
                className="absolute top-0 bottom-0 w-6 -ml-3 z-30 rounded-full"
              />
            )}

            {/* Center of the Exploding Fruit Cell */}
            <div
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
              }}
              className="absolute w-0 h-0"
            >
              {/* Juicy Core Flash */}
              <div
                style={{
                  backgroundColor: fruit.juiceColor,
                  boxShadow: `0 0 28px 10px ${fruit.juiceColor}`,
                  animation: 'fruitSplashRing 0.48s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                }}
                className="absolute w-12 h-12 rounded-full border-4 border-white/90"
              />

              {/* Secondary Shockwave Ring for Special Bomb */}
              {exp.isSpecial && (
                <div
                  style={{
                    borderColor: '#fde047',
                    boxShadow: `0 0 36px 12px ${fruit.juiceColor}`,
                    animation: 'fruitSplashRing 0.58s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                  }}
                  className="absolute w-20 h-20 rounded-full border-4"
                />
              )}

              {/* 12 Juicy Pulp Drops & Seeds Flying Outward */}
              {PARTICLE_VECTORS.map((vec, idx) => {
                const multiplier = exp.isSpecial ? 1.55 : 1.05;
                const bg = vec.isSeed
                  ? fruit.pulpColor
                  : idx % 2 === 0
                  ? fruit.juiceColor
                  : fruit.secondaryColor;

                return (
                  <span
                    key={idx}
                    style={
                      {
                        width: `${vec.size}px`,
                        height: `${vec.isSeed ? vec.size * 1.3 : vec.size}px`,
                        backgroundColor: bg,
                        boxShadow: `0 0 8px ${fruit.juiceColor}`,
                        '--tx': `${vec.dx * multiplier}px`,
                        '--ty': `${vec.dy * multiplier}px`,
                        '--rot': `${vec.rot}deg`,
                        animation:
                          'fruitParticleBurst 0.52s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                      } as React.CSSProperties
                    }
                    className="absolute rounded-full border border-white/70"
                  />
                );
              })}

              {/* Floating Score Pop-up */}
              {exp.scoreText && (
                <div
                  style={{
                    animation: 'scoreFloatUp 0.78s ease-out forwards',
                    textShadow: '0 3px 10px rgba(0,0,0,0.75)',
                  }}
                  className="absolute whitespace-nowrap font-display font-bold text-base sm:text-lg text-amber-200 z-40"
                >
                  {exp.scoreText}
                </div>
              )}
            </div>
          </React.Fragment>
        );
      })}

      {/* Center Combo Celebration Banner */}
      {comboBanner && (
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center z-40">
          <div
            style={{
              animation: 'scoreFloatUp 0.95s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}
            className="px-6 py-2.5 rounded-3xl bg-gradient-to-r from-rose-500 via-amber-500 to-pink-500 border-2 border-white shadow-2xl text-white font-display font-bold text-xl sm:text-2xl tracking-wide"
          >
            {comboBanner}
          </div>
        </div>
      )}
    </div>
  );
};
