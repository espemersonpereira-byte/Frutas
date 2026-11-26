import { ALL_FRUITS, FRUIT_MAP, FruitId } from './fruits';

export interface WorldBiome {
  id: number;
  name: string;
  subtitle: string;
  themeLabel: string;
  levelRange: [number, number];
  signatureFruit: FruitId;
  bgGradient: string;
  cardBg: string;
  boardBorder: string;
  cellTint: string;
  accentColor: string;
  pathColor: string;
}

export interface FruitGoal {
  fruitId: FruitId;
  count: number;
}

export type LevelMode =
  | 'COLETOR'
  | 'GELATINA'
  | 'CONGELADO'
  | 'CAIXOTES'
  | 'MISTURA_REAL';

export interface LevelConfig {
  id: number;
  worldId: number;
  title: string;
  subtitle: string;
  mode: LevelMode;
  rows: number;
  cols: number;
  moves: number;
  /** Standard comfortable Match-3 level timer in seconds (e.g. 150s–195s / 2.5 to 3.25 min) */
  timeLimitSeconds: number;
  targetScore: number;
  starThresholds: [number, number, number];
  availableFruits: FruitId[];
  fruitGoals: FruitGoal[];
  /** true = playable cell, false = void hole */
  playableGrid: boolean[][];
  /** 0 = no jelly, 1 = single jelly, 2 = thick double jelly */
  jellyGrid: number[][];
  /** true = frozen ice crystal overlay on top of fruit */
  iceGrid: boolean[][];
  /** 0 = no crate, 1 = wooden crate, 2 = reinforced crate (cleared by adjacent fruit explosion) */
  crateGrid: number[][];
  totalJellyCount: number;
  totalIceCount: number;
  totalCrateCount: number;
  shapeName: string;
}

export const WORLD_BIOMES: WorldBiome[] = [
  {
    id: 1,
    name: 'Vale dos Morangos',
    subtitle: 'Colinas doces cobertas de morangos suculentos',
    themeLabel: 'Temática de Morango',
    levelRange: [1, 20],
    signatureFruit: 'strawberry',
    bgGradient: 'from-rose-950 via-red-900 to-rose-950',
    cardBg: 'bg-rose-900/55 border-rose-400/35',
    boardBorder: 'border-rose-400/50 bg-rose-950/65',
    cellTint: 'bg-rose-950/75 border-rose-300/20',
    accentColor: '#ff2a55',
    pathColor: '#fb7185',
  },
  {
    id: 2,
    name: 'Baía das Laranjas',
    subtitle: 'Brisa costeira de laranjas solares e néctar cítrico',
    themeLabel: 'Temática de Laranja',
    levelRange: [21, 40],
    signatureFruit: 'orange',
    bgGradient: 'from-amber-950 via-orange-900 to-yellow-950',
    cardBg: 'bg-orange-900/55 border-orange-400/35',
    boardBorder: 'border-orange-400/50 bg-orange-950/65',
    cellTint: 'bg-orange-950/75 border-orange-300/20',
    accentColor: '#ff7b00',
    pathColor: '#fb923c',
  },
  {
    id: 3,
    name: 'Selva das Bananas',
    subtitle: 'Cipós dourados e templos de bananas tropicais',
    themeLabel: 'Temática de Banana',
    levelRange: [41, 60],
    signatureFruit: 'banana',
    bgGradient: 'from-yellow-950 via-amber-900 to-emerald-950',
    cardBg: 'bg-yellow-900/50 border-yellow-400/35',
    boardBorder: 'border-yellow-400/50 bg-yellow-950/65',
    cellTint: 'bg-yellow-950/75 border-yellow-300/20',
    accentColor: '#facc15',
    pathColor: '#fde047',
  },
  {
    id: 4,
    name: 'Colina das Uvas',
    subtitle: 'Parreirais místicos de uvas reais sob o luar',
    themeLabel: 'Temática de Uva',
    levelRange: [61, 80],
    signatureFruit: 'grape',
    bgGradient: 'from-purple-950 via-indigo-950 to-fuchsia-950',
    cardBg: 'bg-purple-900/55 border-purple-400/35',
    boardBorder: 'border-purple-400/50 bg-purple-950/65',
    cellTint: 'bg-purple-950/75 border-purple-300/20',
    accentColor: '#a855f7',
    pathColor: '#c084fc',
  },
  {
    id: 5,
    name: 'Ilha da Melancia',
    subtitle: 'Praias refrescantes e recifes de melancia',
    themeLabel: 'Temática de Melancia',
    levelRange: [81, 100],
    signatureFruit: 'watermelon',
    bgGradient: 'from-emerald-950 via-teal-900 to-rose-950',
    cardBg: 'bg-emerald-900/55 border-emerald-400/35',
    boardBorder: 'border-emerald-400/50 bg-emerald-950/65',
    cellTint: 'bg-emerald-950/75 border-emerald-300/20',
    accentColor: '#10b981',
    pathColor: '#34d399',
  },
  {
    id: 6,
    name: 'Lagoa do Mirtilo',
    subtitle: 'Águas cristalinas de mirtilos azuis',
    themeLabel: 'Temática de Mirtilo',
    levelRange: [101, 120],
    signatureFruit: 'blueberry',
    bgGradient: 'from-blue-950 via-indigo-900 to-slate-950',
    cardBg: 'bg-blue-900/55 border-blue-400/35',
    boardBorder: 'border-blue-400/50 bg-blue-950/65',
    cellTint: 'bg-blue-950/75 border-blue-300/20',
    accentColor: '#3b82f6',
    pathColor: '#60a5fa',
  },
  {
    id: 7,
    name: 'Bosque do Kiwi',
    subtitle: 'Árvores ancestrais de kiwi esmeralda',
    themeLabel: 'Temática de Kiwi',
    levelRange: [121, 140],
    signatureFruit: 'kiwi',
    bgGradient: 'from-lime-950 via-green-900 to-emerald-950',
    cardBg: 'bg-lime-900/55 border-lime-400/35',
    boardBorder: 'border-lime-400/50 bg-lime-950/65',
    cellTint: 'bg-lime-950/75 border-lime-300/20',
    accentColor: '#84cc16',
    pathColor: '#a3e635',
  },
  {
    id: 8,
    name: 'Vulcão do Abacaxi',
    subtitle: 'Crateras douradas de abacaxi tropical',
    themeLabel: 'Temática de Abacaxi',
    levelRange: [141, 160],
    signatureFruit: 'pineapple',
    bgGradient: 'from-amber-950 via-red-950 to-orange-900',
    cardBg: 'bg-amber-900/55 border-amber-400/35',
    boardBorder: 'border-amber-400/50 bg-amber-950/65',
    cellTint: 'bg-amber-950/75 border-amber-300/20',
    accentColor: '#eab308',
    pathColor: '#facc15',
  },
  {
    id: 9,
    name: 'Jardim das Cerejas',
    subtitle: 'Pétalas rosadas e cerejeiras encantadas',
    themeLabel: 'Temática de Cereja',
    levelRange: [161, 180],
    signatureFruit: 'cherry',
    bgGradient: 'from-pink-950 via-rose-900 to-purple-950',
    cardBg: 'bg-pink-900/55 border-pink-400/35',
    boardBorder: 'border-pink-400/50 bg-pink-950/65',
    cellTint: 'bg-pink-950/75 border-pink-300/20',
    accentColor: '#ec4899',
    pathColor: '#f472b6',
  },
  {
    id: 10,
    name: 'Reino da Pitaya',
    subtitle: 'O palácio supremo da pitaya dourada',
    themeLabel: 'Temática de Pitaya',
    levelRange: [181, 200],
    signatureFruit: 'dragonfruit',
    bgGradient: 'from-fuchsia-950 via-rose-950 to-amber-950',
    cardBg: 'bg-fuchsia-900/55 border-amber-400/40',
    boardBorder: 'border-fuchsia-400/50 bg-fuchsia-950/65',
    cellTint: 'bg-fuchsia-950/75 border-fuchsia-300/20',
    accentColor: '#db2777',
    pathColor: '#f43f5e',
  },
];

const STAGE_PREFIXES = [
  'Pomar',
  'Trilha',
  'Fonte',
  'Mirante',
  'Cascata',
  'Ponte',
  'Gruta',
  'Templo',
  'Jardim',
  'Vila',
  'Lago',
  'Oásis',
  'Colina',
  'Cânion',
  'Portal',
  'Santuário',
  'Torre',
  'Palácio',
  'Labirinto',
  'Coroa',
];

const STAGE_SUFFIXES_BY_WORLD: Record<number, string[]> = {
  1: [
    'do Morango Doce', 'de Morango Silvestre', 'do Morango Rubi', 'dos Morangos da Aurora', 'do Morango Encantado',
    'de Morango Carmesim', 'dos Morangos ao Vento', 'de Néctar de Morango', 'do Morango Cintilante', 'do Morango Imperial',
    'da Colheita de Morango', 'do Morango Vermelho', 'do Morango Solar', 'do Morango Brilhante', 'de Morangos em Flor',
    'das Sementes de Morango', 'do Morango Perfumado', 'da Brisa de Morango', 'do Morango Real', 'Supremo de Morango',
  ],
  2: [
    'das Laranjas Doces', 'da Laranja Solar', 'de Laranja Dourada', 'da Laranja Âmbar', 'das Laranjas do Horizonte',
    'de Suco de Laranja', 'da Laranja Cítrica', 'do Farol das Laranjas', 'da Maré de Laranja', 'da Laranja Radiante',
    'das Laranjas de Verão', 'da Laranja Tropical', 'de Laranja Espumante', 'do Pomar de Laranjas', 'da Laranja Flamejante',
    'das Ondas de Laranja', 'do Néctar de Laranja', 'da Laranja Aromática', 'da Costa das Laranjas', 'Rei das Laranjas',
  ],
  3: [
    'da Banana Ouro', 'dos Cipós de Banana', 'da Floresta de Bananas', 'da Banana Escondida', 'da Banana Verde',
    'das Bananas Selvagens', 'da Bananeira Real', 'da Copa das Bananas', 'da Banana Mística', 'da Banana Trovão',
    'do Rio das Bananas', 'da Banana Ancestral', 'das Folhas de Bananeira', 'do Eco das Bananas', 'da Banana Sagrada',
    'da Neblina de Banana', 'do Tesouro de Banana', 'da Banana Suspensa', 'das Bananas Douradas', 'Guardião das Bananas',
  ],
  4: [
    'da Uva Real', 'da Uva Ametista', 'das Uvas Noturnas', 'das Videiras de Uva', 'das Uvas do Luar',
    'da Uva Roxa', 'dos Cristais de Uva', 'da Uva Veludo', 'das Uvas Estelares', 'da Uva Serena',
    'da Safra de Uvas', 'das Uvas do Crepúsculo', 'da Uva Imperial', 'das Uvas Sussurrantes', 'das Uvas Nobres',
    'do Eclipse da Uva', 'da Uva Violeta', 'da Uva Sublime', 'das Uvas Celestiais', 'Soberano das Uvas',
  ],
  5: [
    'da Melancia Doce', 'dos Corais de Melancia', 'da Melancia Esmeralda', 'da Lagoa da Melancia', 'de Polpa de Melancia',
    'das Conchas de Melancia', 'da Melancia Turquesa', 'do Atol da Melancia', 'da Espuma de Melancia', 'da Melancia de Verão',
    'das Pérolas de Melancia', 'da Melancia Marinha', 'da Melancia do Sul', 'da Melancia Cristalina', 'dos Coqueiros de Melancia',
    'da Maré de Melancia', 'do Paraíso da Melancia', 'da Melancia Tropical', 'da Melancia Luminosa', 'Titã da Melancia',
  ],
  6: [
    'do Mirtilo Azul', 'de Mirtilo Safira', 'do Mirtilo Congelado', 'da Geada de Mirtilo', 'do Mirtilo Espelhado',
    'do Glaciar de Mirtilo', 'do Mirtilo Profundo', 'da Aurora de Mirtilo', 'do Mirtilo Celeste', 'das Nuvens de Mirtilo',
    'de Cristal de Mirtilo', 'do Orvalho de Mirtilo', 'do Mirtilo Silencioso', 'do Mirtilo Estrela', 'do Mirtilo de Inverno',
    'do Mirtilo Boreal', 'do Mirtilo Cintilante', 'do Gelo de Mirtilo', 'do Mirtilo Diamante', 'Senhor do Mirtilo',
  ],
  7: [
    'do Kiwi Verde', 'de Kiwi Jade', 'das Raízes de Kiwi', 'do Kiwi Musgoso', 'do Kiwi da Primavera',
    'do Kiwi Frondoso', 'das Fadas do Kiwi', 'do Kiwi Secreto', 'do Riacho de Kiwi', 'do Kiwi Esmeralda',
    'dos Troncos de Kiwi', 'do Kiwi Vivo', 'das Sementes de Kiwi', 'do Orvalho de Kiwi', 'do Kiwi Encantado',
    'da Clareira do Kiwi', 'do Kiwi Eterno', 'dos Ventos do Kiwi', 'do Kiwi Mágico', 'Mestre do Kiwi',
  ],
  8: [
    'do Abacaxi Dourado', 'de Lava de Abacaxi', 'do Abacaxi Vulcânico', 'do Abacaxi Incandescente', 'do Magma de Abacaxi',
    'do Abacaxi Real', 'da Cratera do Abacaxi', 'do Abacaxi Flamejante', 'do Fogo de Abacaxi', 'do Vulcão de Abacaxi',
    'da Forja do Abacaxi', 'do Abacaxi Solar', 'das Cinzas de Abacaxi', 'do Abacaxi Trovão', 'do Abacaxi Reluzente',
    'da Coroa do Abacaxi', 'do Abacaxi Explosivo', 'do Abacaxi de Ouro', 'do Abacaxi Ardente', 'Imperador Abacaxi',
  ],
  9: [
    'das Cerejeiras', 'das Cerejas Doces', 'da Cereja Rosa', 'das Pétalas de Cereja', 'da Cereja Romântica',
    'das Cerejas do Oriente', 'da Cereja Suave', 'da Cereja Perfumada', 'da Harmonia das Cerejas', 'da Cereja de Seda',
    'das Cerejas em Flor', 'da Brisa de Cereja', 'do Sol das Cerejas', 'da Cereja Rubi Dupla', 'da Flor de Cereja',
    'das Borboletas de Cereja', 'da Cereja Primaveril', 'da Cereja de Coral', 'da Cereja Real', 'Rainha das Cerejas',
  ],
  10: [
    'da Pitaya Real', 'da Pitaya Mística', 'do Dragão de Pitaya', 'da Pitaya Suprema', 'da Pitaya Lendária',
    'dos Campeões da Pitaya', 'da Pitaya de Ouro Rosa', 'da Pitaya Infinita', 'da Pitaya das Estrelas', 'da Pitaya Celestial',
    'da Pitaya Diamante', 'da Pitaya Arco-Íris', 'da Pitaya Imperial', 'da Pitaya Estelar', 'da Pitaya Majestosa',
    'da Pitaya da Eternidade', 'da Pitaya Triunfal', 'da Pitaya Gloriosa', 'da Pitaya Soberana', 'Trono Final da Pitaya',
  ],
};

interface ShapeGenerator {
  name: string;
  test: (r: number, c: number, rows: number, cols: number) => boolean;
}

const BOARD_SHAPES: ShapeGenerator[] = [
  {
    name: 'Arena Clássica',
    test: () => true,
  },
  {
    name: 'Cantos Lapidados',
    test: (r, c, rows, cols) =>
      !(
        (r === 0 && c === 0) ||
        (r === 0 && c === cols - 1) ||
        (r === rows - 1 && c === 0) ||
        (r === rows - 1 && c === cols - 1)
      ),
  },
  {
    name: 'Diamante Real',
    test: (r, c, rows, cols) => {
      const cr = (rows - 1) / 2;
      const cc = (cols - 1) / 2;
      return Math.abs(r - cr) + Math.abs(c - cc) <= Math.max(rows, cols) * 0.68;
    },
  },
  {
    name: 'Ampulheta Tropical',
    test: (r, c, rows, cols) => {
      const midR = Math.floor(rows / 2);
      if (r === midR || r === midR - 1) {
        return c >= 1 && c <= cols - 2;
      }
      return true;
    },
  },
  {
    name: 'Ilha com Lagoa Central',
    test: (r, c, rows, cols) => {
      const cr = Math.floor(rows / 2);
      const cc = Math.floor(cols / 2);
      return !(r === cr && c === cc);
    },
  },
  {
    name: 'Cruz de Suco',
    test: (r, c, rows, cols) => {
      const inTopBottomCorner =
        (r === 0 || r === rows - 1) && (c <= 1 || c >= cols - 2);
      const inSideCorner =
        (c === 0 || c === cols - 1) && (r <= 1 || r >= rows - 2);
      return !(inTopBottomCorner || inSideCorner);
    },
  },
  {
    name: 'Pontes Gêmeas',
    test: (r, c, rows, cols) => {
      const midC = Math.floor(cols / 2);
      if (c === midC && (r === 0 || r === rows - 1)) return false;
      return true;
    },
  },
  {
    name: 'Coração de Fruta',
    test: (r, c, rows, cols) => {
      if (r === 0 && (c === 0 || c === cols - 1 || c === Math.floor(cols / 2)))
        return false;
      if (r === rows - 1 && (c <= 1 || c >= cols - 2)) return false;
      if (r === rows - 2 && (c === 0 || c === cols - 1)) return false;
      return true;
    },
  },
  {
    name: 'Fortaleza das Frutas',
    test: (r, c, rows, cols) => {
      if (r === 1 && (c === 1 || c === cols - 2)) return false;
      if (r === rows - 2 && (c === 1 || c === cols - 2)) return false;
      return true;
    },
  },
  {
    name: 'Vale Escalonado',
    test: (r, c, rows, cols) => {
      if (r === 0 && c >= cols - 2) return false;
      if (r === rows - 1 && c <= 1) return false;
      return true;
    },
  },
  {
    name: 'Coroa Dourada',
    test: (r, c, rows, cols) => {
      if (r === 0 && c % 2 === 1) return false;
      if (r === rows - 1 && (c === 0 || c === cols - 1)) return false;
      return true;
    },
  },
  {
    name: 'Borboleta Cítrica',
    test: (r, c, rows, cols) => {
      const midC = Math.floor(cols / 2);
      if ((r === 0 || r === rows - 1) && Math.abs(c - midC) <= 1) return false;
      return true;
    },
  },
  {
    name: 'Anel de Rubi',
    test: (r, c, rows, cols) => {
      const cr = (rows - 1) / 2;
      const cc = (cols - 1) / 2;
      const dist = Math.max(Math.abs(r - cr), Math.abs(c - cc));
      return dist > 0.6;
    },
  },
  {
    name: 'Pirâmide Solar',
    test: (r, c, _rows, cols) => {
      if (r === 0 && (c <= 1 || c >= cols - 2)) return false;
      if (r === 1 && (c === 0 || c === cols - 1)) return false;
      return true;
    },
  },
  {
    name: 'Escudo Imperial',
    test: (r, c, rows, cols) => {
      if (r === rows - 1 && (c === 0 || c === cols - 1)) return false;
      if (r === rows - 2 && (c === 0 || c === cols - 1)) return false;
      if (r === 0 && c === Math.floor(cols / 2)) return false;
      return true;
    },
  },
  {
    name: 'Pilares do Templo',
    test: (r, c, rows, cols) => {
      if ((r === 2 || r === rows - 3) && (c === 2 || c === cols - 3)) return false;
      return true;
    },
  },
  {
    name: 'Estrela Tropical',
    test: (r, c, rows, cols) => {
      if ((r === 0 || r === rows - 1) && (c === 1 || c === cols - 2)) return false;
      if ((c === 0 || c === cols - 1) && (r === 1 || r === rows - 2)) return false;
      return true;
    },
  },
  {
    name: 'Cânion Duplo',
    test: (r, c, rows, cols) => {
      if (r === Math.floor(rows / 2) && (c === 1 || c === cols - 2)) return false;
      return true;
    },
  },
  {
    name: 'Arco Real',
    test: (r, c, rows, cols) => {
      if (r === rows - 1 && Math.abs(c - (cols - 1) / 2) < 1.2) return false;
      if (r === 0 && (c === 0 || c === cols - 1)) return false;
      return true;
    },
  },
  {
    name: 'Colmeia de Néctar',
    test: (r, c, rows, cols) => {
      if ((r + c) % 7 === 0 && r > 0 && r < rows - 1 && c > 0 && c < cols - 1)
        return false;
      return true;
    },
  },
];

function seededNumber(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function buildAll200Levels(): LevelConfig[] {
  const levels: LevelConfig[] = [];
  const allFruitIds: FruitId[] = ALL_FRUITS.map((f) => f.id);

  for (let id = 1; id <= 200; id++) {
    const worldId = Math.ceil(id / 20);
    const indexInWorld = (id - 1) % 20;
    const prefix = STAGE_PREFIXES[(id * 3 + worldId) % STAGE_PREFIXES.length];
    const suffix = STAGE_SUFFIXES_BY_WORLD[worldId][indexInWorld];
    const title = `${prefix} ${suffix}`;

    const sizeOptions: [number, number][] = [
      [6, 6],
      [7, 6],
      [6, 7],
      [7, 7],
      [8, 7],
      [7, 8],
      [8, 8],
    ];
    const [rows, cols] =
      id <= 5
        ? sizeOptions[Math.min(id - 1, 3)]
        : sizeOptions[(id * 5 + worldId) % sizeOptions.length];

    const shapeIdx = id === 1 ? 0 : (id * 7 + worldId * 3) % BOARD_SHAPES.length;
    const shape = BOARD_SHAPES[shapeIdx];

    const playableGrid: boolean[][] = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) => shape.test(r, c, rows, cols))
    );

    // Distinct subset of fruits, always anchored by this World's Signature Fruit
    const numFruitTypes = id <= 15 ? 5 : id <= 110 ? 6 : 7;
    const worldBiome = WORLD_BIOMES[worldId - 1];
    const availableFruits: FruitId[] = [worldBiome.signatureFruit];

    const coprimeSteps = [1, 5, 7, 11];
    const step = coprimeSteps[(id + worldId) % coprimeSteps.length];
    let cursor = (id * 3 + worldId) % allFruitIds.length;
    for (
      let i = 0;
      i < allFruitIds.length && availableFruits.length < numFruitTypes;
      i++
    ) {
      const candidate = allFruitIds[cursor % allFruitIds.length];
      if (!availableFruits.includes(candidate)) {
        availableFruits.push(candidate);
      }
      cursor += step;
    }

    const modes: LevelMode[] = [
      'COLETOR',
      'GELATINA',
      'CONGELADO',
      'CAIXOTES',
      'MISTURA_REAL',
    ];
    let mode: LevelMode = 'COLETOR';
    if (id <= 3) {
      mode = 'COLETOR';
    } else if (id % 20 === 0) {
      mode = 'MISTURA_REAL';
    } else {
      mode = modes[(id + worldId) % modes.length];
    }

    const jellyGrid: number[][] = Array.from({ length: rows }, () =>
      Array(cols).fill(0)
    );
    const iceGrid: boolean[][] = Array.from({ length: rows }, () =>
      Array(cols).fill(false)
    );
    const crateGrid: number[][] = Array.from({ length: rows }, () =>
      Array(cols).fill(0)
    );

    let totalJellyCount = 0;
    let totalIceCount = 0;
    let totalCrateCount = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!playableGrid[r][c]) continue;
        const n = seededNumber(id * 1000 + r * 31 + c * 17);

        if (mode === 'GELATINA' || mode === 'MISTURA_REAL') {
          const symN = seededNumber(
            id * 777 + Math.min(r, rows - 1 - r) * 29 + Math.min(c, cols - 1 - c) * 13
          );
          if (symN > 0.42) {
            const layers = id > 45 && symN > 0.74 ? 2 : 1;
            jellyGrid[r][c] = layers;
            totalJellyCount += layers;
          }
        }

        if (mode === 'CONGELADO' || (mode === 'MISTURA_REAL' && id > 10)) {
          if (r >= 1 && n > 0.66 && crateGrid[r][c] === 0) {
            iceGrid[r][c] = true;
            totalIceCount++;
          }
        }

        if (mode === 'CAIXOTES' || (mode === 'MISTURA_REAL' && id >= 20)) {
          if (r >= 2 && r <= rows - 2 && c >= 1 && c <= cols - 2 && n < 0.22) {
            iceGrid[r][c] = false;
            const hp = id > 90 && n < 0.09 ? 2 : 1;
            crateGrid[r][c] = hp;
            totalCrateCount += hp;
          }
        }
      }
    }

    const centerR = Math.floor(rows / 2);
    const centerC = Math.floor(cols / 2);
    if ((mode === 'GELATINA' || mode === 'MISTURA_REAL') && totalJellyCount < 6) {
      for (let r = 1; r < rows - 1; r++) {
        for (let c = 1; c < cols - 1; c++) {
          if (playableGrid[r][c] && jellyGrid[r][c] === 0 && (r + c + id) % 2 === 0) {
            jellyGrid[r][c] = 1;
            totalJellyCount++;
          }
        }
      }
    }

    if (mode === 'CONGELADO' && totalIceCount < 5) {
      for (let r = 1; r < rows - 1; r++) {
        for (let c = 1; c < cols - 1; c++) {
          if (playableGrid[r][c] && !iceGrid[r][c] && (r * 3 + c + id) % 3 === 0) {
            iceGrid[r][c] = true;
            totalIceCount++;
          }
        }
      }
    }

    if (mode === 'CAIXOTES' && totalCrateCount < 4) {
      const coords = [
        [centerR, Math.max(1, centerC - 1)],
        [centerR, Math.min(cols - 2, centerC + 1)],
        [Math.max(1, centerR - 1), centerC],
        [Math.min(rows - 2, centerR + 1), centerC],
      ];
      for (const [cr, cc] of coords) {
        if (playableGrid[cr][cc] && crateGrid[cr][cc] === 0) {
          crateGrid[cr][cc] = 1;
          iceGrid[cr][cc] = false;
          totalCrateCount++;
        }
      }
    }

    // Build Fruit Collection Goals — ALWAYS featuring the World's signature fruit first!
    const fruitGoals: FruitGoal[] = [];
    if (mode === 'COLETOR') {
      const goalTypesCount = id <= 8 ? 2 : 3;
      const baseAmount = Math.min(28, 10 + Math.floor(id * 0.12) + (id % 5) * 2);
      for (let g = 0; g < goalTypesCount; g++) {
        fruitGoals.push({
          fruitId: availableFruits[g],
          count: baseAmount + g * 3,
        });
      }
    } else if (mode === 'MISTURA_REAL') {
      fruitGoals.push({
        fruitId: availableFruits[0], // World signature fruit
        count: 14 + (id % 9),
      });
      fruitGoals.push({
        fruitId: availableFruits[1],
        count: 12 + (id % 7),
      });
    } else {
      // Primary themed fruit goal for this world alongside obstacle clearing
      fruitGoals.push({
        fruitId: worldBiome.signatureFruit,
        count: 12 + (id % 10),
      });
    }

    const moves = Math.max(
      18,
      Math.min(36, 20 + Math.floor(totalJellyCount * 0.35) + Math.floor(totalCrateCount * 0.5) + (id % 7))
    );

    // Normal, comfortable casual Match-3 level timer (2m 30s to 3m 15s = 150s to 195s)
    const timeLimitSeconds = Math.min(
      195,
      150 + Math.floor(moves * 1.2)
    );

    const targetScore = 1200 + id * 165 + (id % 10) * 90;
    const starThresholds: [number, number, number] = [
      targetScore,
      Math.round(targetScore * 1.45),
      Math.round(targetScore * 2.0),
    ];

    const sigFruitName = FRUIT_MAP[worldBiome.signatureFruit].name;
    const modeLabels: Record<LevelMode, string> = {
      COLETOR: `Colheita de ${sigFruitName}`,
      GELATINA: `Gelatina de ${sigFruitName}`,
      CONGELADO: `${sigFruitName} no Gelo`,
      CAIXOTES: `Caixotes de ${sigFruitName}`,
      MISTURA_REAL: `Festival de ${sigFruitName}`,
    };

    levels.push({
      id,
      worldId,
      title,
      subtitle: `${modeLabels[mode]} · Tabuleiro ${rows}×${cols} (${shape.name})`,
      mode,
      rows,
      cols,
      moves,
      timeLimitSeconds,
      targetScore,
      starThresholds,
      availableFruits,
      fruitGoals,
      playableGrid,
      jellyGrid,
      iceGrid,
      crateGrid,
      totalJellyCount,
      totalIceCount,
      totalCrateCount,
      shapeName: shape.name,
    });
  }

  return levels;
}

export const ALL_200_LEVELS: LevelConfig[] = buildAll200Levels();

export function getLevelById(levelId: number): LevelConfig {
  const idx = Math.max(1, Math.min(200, levelId)) - 1;
  return ALL_200_LEVELS[idx];
}

export function getWorldByLevelId(levelId: number): WorldBiome {
  const worldId = Math.ceil(Math.max(1, Math.min(200, levelId)) / 20);
  return WORLD_BIOMES[worldId - 1];
}
