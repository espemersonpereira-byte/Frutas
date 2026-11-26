import { FruitId } from '../data/fruits';

export interface LevelProgress {
  stars: number; // 0 to 3
  bestScore: number;
}

export interface UserProfile {
  name: string;
  favoriteFruit: FruitId;
  registeredAt: string;
}

export interface DailyRewardState {
  lastClaimDate: string | null; // YYYY-MM-DD in local time
  streak: number;               // Consecutive days claimed
  totalClaimed: number;
}

export interface DailyRewardTier {
  day: number;
  title: string;
  coins: number;
  boosters: {
    hammer?: number;
    shuffle?: number;
    extraMoves?: number;
    rowBlast?: number;
  };
  highlight?: boolean;
}

export const DAILY_REWARD_TIERS: DailyRewardTier[] = [
  {
    day: 1,
    title: 'Cesta de Boas-Vindas',
    coins: 75,
    boosters: { hammer: 1 },
  },
  {
    day: 2,
    title: 'Brisa Cítrica',
    coins: 100,
    boosters: { shuffle: 1 },
  },
  {
    day: 3,
    title: 'Néctar Dourado',
    coins: 125,
    boosters: { extraMoves: 1 },
  },
  {
    day: 4,
    title: 'Combo de Uva Real',
    coins: 150,
    boosters: { rowBlast: 1 },
  },
  {
    day: 5,
    title: 'Colheita Tropical',
    coins: 200,
    boosters: { hammer: 2, shuffle: 1 },
  },
  {
    day: 6,
    title: 'Tempestade de Suco',
    coins: 250,
    boosters: { extraMoves: 1, rowBlast: 1 },
  },
  {
    day: 7,
    title: 'Baú Real da Pitaya',
    coins: 500,
    boosters: { hammer: 2, shuffle: 2, extraMoves: 2, rowBlast: 2 },
    highlight: true,
  },
];

export interface PlayerSaveData {
  userProfile: UserProfile | null;
  hasStartedGame: boolean;
  highestUnlockedLevel: number;
  levels: Record<number, LevelProgress>;
  boosters: {
    hammer: number;      // Explodes any single tile/obstacle
    shuffle: number;     // Shuffles all fruits on the board
    extraMoves: number;  // Adds +5 moves immediately
    rowBlast: number;    // Explodes full row & col cross
  };
  coins: number;
  soundEnabled: boolean;
  dailyReward: DailyRewardState;
}

const STORAGE_KEY = 'fruta_crush_saga_save_v1';

export const DEFAULT_SAVE: PlayerSaveData = {
  userProfile: null,
  hasStartedGame: false,
  highestUnlockedLevel: 1,
  levels: {},
  boosters: {
    hammer: 3,
    shuffle: 3,
    extraMoves: 2,
    rowBlast: 2,
  },
  coins: 250,
  soundEnabled: true,
  dailyReward: {
    lastClaimDate: null,
    streak: 0,
    totalClaimed: 0,
  },
};

export function formatLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayDateKey(): string {
  return formatLocalDateKey(new Date());
}

export function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return formatLocalDateKey(d);
}

export function getDailyRewardStatus(saveData: PlayerSaveData): {
  canClaimToday: boolean;
  effectiveStreak: number;
  activeDayNumber: number; // 1 to 7
  activeTier: DailyRewardTier;
} {
  const today = getTodayDateKey();
  const yesterday = getYesterdayDateKey();
  const { lastClaimDate, streak } = saveData.dailyReward;

  const canClaimToday = lastClaimDate !== today;

  let effectiveStreak = streak;
  if (lastClaimDate !== today && lastClaimDate !== yesterday) {
    effectiveStreak = 0;
  }

  const activeDayNumber = canClaimToday
    ? (effectiveStreak % 7) + 1
    : ((Math.max(1, effectiveStreak) - 1) % 7) + 1;

  const activeTier = DAILY_REWARD_TIERS[activeDayNumber - 1];

  return {
    canClaimToday,
    effectiveStreak,
    activeDayNumber,
    activeTier,
  };
}

export function loadPlayerSave(): PlayerSaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw);
    const hasProgress =
      parsed.hasStartedGame === true ||
      (parsed.highestUnlockedLevel && parsed.highestUnlockedLevel > 1) ||
      (parsed.levels && Object.keys(parsed.levels).length > 0);

    return {
      ...DEFAULT_SAVE,
      ...parsed,
      hasStartedGame: Boolean(hasProgress),
      userProfile: parsed.userProfile || null,
      boosters: {
        ...DEFAULT_SAVE.boosters,
        ...(parsed.boosters || {}),
      },
      dailyReward: {
        ...DEFAULT_SAVE.dailyReward,
        ...(parsed.dailyReward || {}),
      },
      levels: parsed.levels || {},
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

export function savePlayerData(data: PlayerSaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues in private browsing
  }
}
