import React from 'react';
import { FruitId, SpecialType } from '../data/fruits';

interface FruitSvgProps {
  fruitId: FruitId;
  special?: SpecialType;
  className?: string;
}

export const FruitSvg: React.FC<FruitSvgProps> = ({
  fruitId,
  special = 'none',
  className = 'w-full h-full',
}) => {
  if (special === 'rainbow') {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        <defs>
          <radialGradient id="rainbowCore" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#fde047" />
            <stop offset="60%" stopColor="#ec4899" />
            <stop offset="85%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#10b981" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="url(#rainbowCore)" stroke="#ffffff" strokeWidth="4" />
        {/* Colorful Fruit Petals around the Star Fruit Bomb */}
        <circle cx="50" cy="20" r="8" fill="#ff2a55" stroke="#fff" strokeWidth="2" />
        <circle cx="76" cy="35" r="8" fill="#facc15" stroke="#fff" strokeWidth="2" />
        <circle cx="76" cy="65" r="8" fill="#22c55e" stroke="#fff" strokeWidth="2" />
        <circle cx="50" cy="80" r="8" fill="#3b82f6" stroke="#fff" strokeWidth="2" />
        <circle cx="24" cy="65" r="8" fill="#a855f7" stroke="#fff" strokeWidth="2" />
        <circle cx="24" cy="35" r="8" fill="#f97316" stroke="#fff" strokeWidth="2" />
        <path
          d="M50 30 L56 44 L70 46 L59 56 L62 70 L50 63 L38 70 L41 56 L30 46 L44 44 Z"
          fill="#ffffff"
        />
      </svg>
    );
  }

  const renderFruitGraphic = () => {
    switch (fruitId) {
      case 'strawberry':
        return (
          <g>
            <defs>
              <linearGradient id="strawGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff6b8b" />
                <stop offset="45%" stopColor="#ff1e42" />
                <stop offset="100%" stopColor="#a30021" />
              </linearGradient>
            </defs>
            <path
              d="M50 22 C74 22, 88 42, 80 68 C73 86, 58 95, 50 95 C42 95, 27 86, 20 68 C12 42, 26 22, 50 22 Z"
              fill="url(#strawGrad)"
              stroke="#ffffff"
              strokeWidth="3.5"
            />
            <ellipse cx="36" cy="44" rx="8" ry="15" transform="rotate(-22 36 44)" fill="#ffffff" fillOpacity="0.45" />
            {/* Seeds */}
            <circle cx="42" cy="52" r="2.4" fill="#fef08a" />
            <circle cx="58" cy="50" r="2.4" fill="#fef08a" />
            <circle cx="50" cy="64" r="2.4" fill="#fef08a" />
            <circle cx="36" cy="68" r="2.4" fill="#fef08a" />
            <circle cx="64" cy="68" r="2.4" fill="#fef08a" />
            <circle cx="45" cy="80" r="2.4" fill="#fef08a" />
            <circle cx="56" cy="80" r="2.4" fill="#fef08a" />
            {/* Crown Leaves */}
            <path
              d="M50 25 C40 12, 24 14, 22 25 C32 29, 42 30, 50 25 Z"
              fill="#22c55e"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <path
              d="M50 25 C60 12, 76 14, 78 25 C68 29, 58 30, 50 25 Z"
              fill="#16a34a"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <path
              d="M50 27 C43 13, 50 6, 50 6 C50 6, 57 13, 50 27 Z"
              fill="#4ade80"
              stroke="#ffffff"
              strokeWidth="2"
            />
          </g>
        );

      case 'orange':
        return (
          <g>
            <defs>
              <radialGradient id="orangeGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="45%" stopColor="#ff8800" />
                <stop offset="100%" stopColor="#c2410c" />
              </radialGradient>
            </defs>
            <circle cx="50" cy="55" r="36" fill="url(#orangeGrad)" stroke="#ffffff" strokeWidth="3.5" />
            <ellipse cx="37" cy="40" rx="11" ry="6" transform="rotate(-30 37 40)" fill="#ffffff" fillOpacity="0.5" />
            <circle cx="65" cy="55" r="1.8" fill="#9a3412" fillOpacity="0.5" />
            <circle cx="58" cy="70" r="1.8" fill="#9a3412" fillOpacity="0.5" />
            <circle cx="70" cy="65" r="1.8" fill="#9a3412" fillOpacity="0.5" />
            {/* Stem & Leaf */}
            <path d="M50 19 L50 11" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
            <path
              d="M52 16 C64 8, 78 13, 74 25 C65 28, 56 23, 52 16 Z"
              fill="#22c55e"
              stroke="#ffffff"
              strokeWidth="2"
            />
          </g>
        );

      case 'banana':
        return (
          <g>
            <defs>
              <linearGradient id="bananaGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="45%" stopColor="#facc15" />
                <stop offset="100%" stopColor="#ca8a04" />
              </linearGradient>
            </defs>
            <path
              d="M26 20 C14 48, 28 84, 72 88 C84 89, 89 80, 82 74 C52 67, 40 46, 42 22 C43 13, 30 12, 26 20 Z"
              fill="url(#bananaGrad)"
              stroke="#ffffff"
              strokeWidth="3.5"
            />
            <path
              d="M32 32 C26 52, 36 73, 64 79"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeOpacity="0.6"
            />
            <circle cx="34" cy="17" r="5" fill="#713f12" />
            <circle cx="82" cy="81" r="4" fill="#713f12" />
          </g>
        );

      case 'grape':
        return (
          <g>
            <defs>
              <radialGradient id="grapeGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#e879f9" />
                <stop offset="50%" stopColor="#9333ea" />
                <stop offset="100%" stopColor="#4c1d95" />
              </radialGradient>
            </defs>
            <path d="M50 22 L50 10" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
            <path d="M50 16 C35 8, 25 14, 28 24 C36 25, 45 21, 50 16 Z" fill="#22c55e" stroke="#fff" strokeWidth="2" />
            {/* Grape cluster spheres */}
            {[
              [34, 38],
              [50, 36],
              [66, 38],
              [28, 54],
              [43, 53],
              [58, 53],
              [72, 54],
              [36, 69],
              [50, 69],
              [64, 69],
              [50, 83],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r="12.5" fill="url(#grapeGrad)" stroke="#ffffff" strokeWidth="2.2" />
                <circle cx={cx - 3.5} cy={cy - 3.5} r="3" fill="#ffffff" fillOpacity="0.55" />
              </g>
            ))}
          </g>
        );

      case 'watermelon':
        return (
          <g>
            <defs>
              <linearGradient id="melonFlesh" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff4d6d" />
                <stop offset="100%" stopColor="#c9184a" />
              </linearGradient>
            </defs>
            {/* Outer green rind */}
            <path
              d="M12 62 A40 40 0 0 0 88 62 L50 16 Z"
              fill="#15803d"
              stroke="#ffffff"
              strokeWidth="3.5"
            />
            {/* White inner rind */}
            <path d="M17 59 A35 35 0 0 0 83 59 L50 20 Z" fill="#dcfce7" />
            {/* Red juicy flesh */}
            <path d="M21 56 A31 31 0 0 0 79 56 L50 23 Z" fill="url(#melonFlesh)" />
            {/* Glossy highlight */}
            <path d="M46 31 L32 50" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.45" />
            {/* Black watermelon seeds */}
            <ellipse cx="50" cy="44" rx="2.5" ry="4" fill="#0f172a" />
            <ellipse cx="39" cy="53" rx="2.5" ry="4" transform="rotate(15 39 53)" fill="#0f172a" />
            <ellipse cx="61" cy="53" rx="2.5" ry="4" transform="rotate(-15 61 53)" fill="#0f172a" />
            <ellipse cx="50" cy="60" rx="2.5" ry="4" fill="#0f172a" />
          </g>
        );

      case 'blueberry':
        return (
          <g>
            <defs>
              <radialGradient id="blueGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#93c5fd" />
                <stop offset="45%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#1e1b4b" />
              </radialGradient>
            </defs>
            <circle cx="50" cy="54" r="35" fill="url(#blueGrad)" stroke="#ffffff" strokeWidth="3.5" />
            {/* Blueberry star crown */}
            <path
              d="M36 24 L43 16 L50 22 L57 16 L64 24 L59 31 L41 31 Z"
              fill="#1e3a8a"
              stroke="#93c5fd"
              strokeWidth="2"
            />
            <ellipse cx="36" cy="43" rx="11" ry="6" transform="rotate(-28 36 43)" fill="#ffffff" fillOpacity="0.55" />
            <circle cx="65" cy="68" r="4" fill="#60a5fa" fillOpacity="0.35" />
          </g>
        );

      case 'kiwi':
        return (
          <g>
            <defs>
              <radialGradient id="kiwiGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="32%" stopColor="#ecfccb" />
                <stop offset="45%" stopColor="#84cc16" />
                <stop offset="92%" stopColor="#4d7c0f" />
                <stop offset="100%" stopColor="#78350f" />
              </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="38" fill="#854d0e" stroke="#ffffff" strokeWidth="3.5" />
            <circle cx="50" cy="50" r="33" fill="url(#kiwiGrad)" />
            <ellipse cx="50" cy="50" rx="11" ry="9" fill="#fefce8" />
            {/* Kiwi seeds ring */}
            {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
              <circle
                key={deg}
                cx={50 + 17 * Math.cos((deg * Math.PI) / 180)}
                cy={50 + 17 * Math.sin((deg * Math.PI) / 180)}
                r="2.2"
                fill="#1e293b"
              />
            ))}
          </g>
        );

      case 'pineapple':
        return (
          <g>
            <defs>
              <linearGradient id="pineGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
            </defs>
            {/* Spiky tropical crown */}
            <path
              d="M50 8 L40 28 L26 16 L34 34 L50 32 L66 34 L74 16 L60 28 Z"
              fill="#16a34a"
              stroke="#ffffff"
              strokeWidth="2.5"
            />
            {/* Pineapple body */}
            <rect
              x="24"
              y="30"
              width="52"
              height="60"
              rx="24"
              fill="url(#pineGrad)"
              stroke="#ffffff"
              strokeWidth="3.5"
            />
            {/* Crosshatch diamond lines */}
            <path
              d="M32 45 L68 75 M28 60 L58 85 M42 35 L72 60 M68 45 L32 75 M72 60 L42 85 M58 35 L28 60"
              stroke="#92400e"
              strokeWidth="2.2"
              strokeOpacity="0.45"
            />
            <ellipse cx="36" cy="48" rx="5" ry="11" fill="#ffffff" fillOpacity="0.45" />
          </g>
        );

      case 'peach':
        return (
          <g>
            <defs>
              <radialGradient id="peachGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="45%" stopColor="#fb7185" />
                <stop offset="100%" stopColor="#e11d48" />
              </radialGradient>
            </defs>
            <path
              d="M50 26 C32 14, 12 32, 16 56 C20 77, 42 90, 50 93 C58 90, 80 77, 84 56 C88 32, 68 14, 50 26 Z"
              fill="url(#peachGrad)"
              stroke="#ffffff"
              strokeWidth="3.5"
            />
            {/* Peach crease */}
            <path
              d="M50 26 C62 42, 60 68, 50 91"
              fill="none"
              stroke="#be123c"
              strokeWidth="2.5"
              strokeOpacity="0.45"
            />
            <ellipse cx="32" cy="45" rx="8" ry="13" transform="rotate(-18 32 45)" fill="#ffffff" fillOpacity="0.48" />
            <path
              d="M50 23 C62 10, 78 13, 75 24 C65 28, 56 26, 50 23 Z"
              fill="#22c55e"
              stroke="#ffffff"
              strokeWidth="2"
            />
          </g>
        );

      case 'cherry':
        return (
          <g>
            <defs>
              <radialGradient id="cherryGrad" cx="32%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#fda4af" />
                <stop offset="40%" stopColor="#e11d48" />
                <stop offset="100%" stopColor="#881337" />
              </radialGradient>
            </defs>
            {/* Twin Stems */}
            <path
              d="M34 55 C36 32, 48 20, 56 12 C56 12, 62 32, 68 58"
              fill="none"
              stroke="#15803d"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M56 13 C70 8, 82 14, 78 24 C68 26, 61 20, 56 13 Z"
              fill="#22c55e"
              stroke="#ffffff"
              strokeWidth="2"
            />
            {/* Left Cherry */}
            <circle cx="32" cy="68" r="20" fill="url(#cherryGrad)" stroke="#ffffff" strokeWidth="3.2" />
            <ellipse cx="25" cy="61" rx="5" ry="3" transform="rotate(-30 25 61)" fill="#ffffff" fillOpacity="0.65" />
            {/* Right Cherry */}
            <circle cx="68" cy="70" r="20" fill="url(#cherryGrad)" stroke="#ffffff" strokeWidth="3.2" />
            <ellipse cx="61" cy="63" rx="5" ry="3" transform="rotate(-30 61 63)" fill="#ffffff" fillOpacity="0.65" />
          </g>
        );

      case 'mango':
        return (
          <g>
            <defs>
              <linearGradient id="mangoGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#84cc16" />
              </linearGradient>
            </defs>
            <path
              d="M46 18 C72 16, 86 38, 78 65 C72 84, 52 94, 34 88 C18 82, 18 62, 24 44 C30 28, 34 19, 46 18 Z"
              fill="url(#mangoGrad)"
              stroke="#ffffff"
              strokeWidth="3.5"
            />
            <ellipse cx="38" cy="42" rx="7" ry="15" transform="rotate(20 38 42)" fill="#ffffff" fillOpacity="0.45" />
            <path
              d="M48 18 C58 8, 74 10, 72 20 C62 24, 54 21, 48 18 Z"
              fill="#16a34a"
              stroke="#ffffff"
              strokeWidth="2"
            />
          </g>
        );

      case 'dragonfruit':
        return (
          <g>
            <defs>
              <radialGradient id="dragonOuter" cx="50%" cy="50%" r="50%">
                <stop offset="65%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#be185d" />
              </radialGradient>
            </defs>
            {/* Outer flame scales */}
            <path
              d="M50 8 L60 22 L78 16 L74 34 L90 46 L78 62 L84 78 L66 78 L50 92 L34 78 L16 78 L22 62 L10 46 L26 34 L22 16 L40 22 Z"
              fill="url(#dragonOuter)"
              stroke="#ffffff"
              strokeWidth="3"
            />
            {/* White dragonfruit pulp */}
            <circle cx="50" cy="52" r="24" fill="#fdf2f8" stroke="#84cc16" strokeWidth="2.5" />
            {/* Crunchy black sesame-like seeds */}
            {[
              [44, 43],
              [56, 43],
              [50, 52],
              [39, 53],
              [61, 53],
              [45, 62],
              [55, 62],
              [50, 37],
              [50, 67],
            ].map(([sx, sy], i) => (
              <circle key={i} cx={sx} cy={sy} r="2.2" fill="#0f172a" />
            ))}
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 100 100" className={className}>
      {renderFruitGraphic()}

      {/* Special Power-up Overlays */}
      {special === 'striped-h' && (
        <g>
          <rect x="8" y="34" width="84" height="9" rx="4.5" fill="#ffffff" fillOpacity="0.88" stroke="#facc15" strokeWidth="2" />
          <rect x="8" y="57" width="84" height="9" rx="4.5" fill="#ffffff" fillOpacity="0.88" stroke="#facc15" strokeWidth="2" />
          <path d="M4 50 L18 42 L18 58 Z M96 50 L82 42 L82 58 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
        </g>
      )}

      {special === 'striped-v' && (
        <g>
          <rect x="34" y="8" width="9" height="84" rx="4.5" fill="#ffffff" fillOpacity="0.88" stroke="#38bdf8" strokeWidth="2" />
          <rect x="57" y="8" width="9" height="84" rx="4.5" fill="#ffffff" fillOpacity="0.88" stroke="#38bdf8" strokeWidth="2" />
          <path d="M50 4 L42 18 L58 18 Z M50 96 L42 82 L58 82 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.5" />
        </g>
      )}

      {special === 'bomb' && (
        <g>
          <circle
            cx="50"
            cy="50"
            r="43"
            fill="none"
            stroke="#fde047"
            strokeWidth="5"
            strokeDasharray="10 6"
          />
          <circle cx="50" cy="50" r="39" fill="#fef08a" fillOpacity="0.24" />
          <path
            d="M50 6 L54 18 L66 18 L56 25 L60 36 L50 29 L40 36 L44 25 L34 18 L46 18 Z"
            fill="#facc15"
            stroke="#ffffff"
            strokeWidth="2"
          />
        </g>
      )}
    </svg>
  );
};
