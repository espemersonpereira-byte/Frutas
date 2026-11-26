export type FruitId =
  | 'strawberry'
  | 'orange'
  | 'banana'
  | 'grape'
  | 'watermelon'
  | 'blueberry'
  | 'kiwi'
  | 'pineapple'
  | 'peach'
  | 'cherry'
  | 'mango'
  | 'dragonfruit';

export type SpecialType =
  | 'none'
  | 'striped-h'
  | 'striped-v'
  | 'bomb'
  | 'rainbow';

export interface FruitDefinition {
  id: FruitId;
  name: string;
  juiceColor: string;
  secondaryColor: string;
  pulpColor: string;
  glowColor: string;
  bgBadge: string;
}

export const ALL_FRUITS: FruitDefinition[] = [
  {
    id: 'strawberry',
    name: 'Morango',
    juiceColor: '#ff2a55',
    secondaryColor: '#ff758f',
    pulpColor: '#fef08a',
    glowColor: 'rgba(255, 42, 85, 0.55)',
    bgBadge: 'from-rose-500 to-red-600',
  },
  {
    id: 'orange',
    name: 'Laranja',
    juiceColor: '#ff7b00',
    secondaryColor: '#ffb703',
    pulpColor: '#fff3b0',
    glowColor: 'rgba(255, 123, 0, 0.55)',
    bgBadge: 'from-orange-400 to-amber-600',
  },
  {
    id: 'banana',
    name: 'Banana',
    juiceColor: '#facc15',
    secondaryColor: '#fef08a',
    pulpColor: '#ca8a04',
    glowColor: 'rgba(250, 204, 21, 0.55)',
    bgBadge: 'from-yellow-400 to-amber-500',
  },
  {
    id: 'grape',
    name: 'Uva',
    juiceColor: '#9333ea',
    secondaryColor: '#c084fc',
    pulpColor: '#f3e8ff',
    glowColor: 'rgba(147, 51, 234, 0.55)',
    bgBadge: 'from-purple-500 to-indigo-700',
  },
  {
    id: 'watermelon',
    name: 'Melancia',
    juiceColor: '#16a34a',
    secondaryColor: '#ff3b5c',
    pulpColor: '#1e293b',
    glowColor: 'rgba(22, 163, 74, 0.55)',
    bgBadge: 'from-emerald-500 to-rose-500',
  },
  {
    id: 'blueberry',
    name: 'Mirtilo',
    juiceColor: '#2563eb',
    secondaryColor: '#60a5fa',
    pulpColor: '#dbeafe',
    glowColor: 'rgba(37, 99, 235, 0.55)',
    bgBadge: 'from-blue-500 to-indigo-600',
  },
  {
    id: 'kiwi',
    name: 'Kiwi',
    juiceColor: '#65a30d',
    secondaryColor: '#bef264',
    pulpColor: '#3f2e21',
    glowColor: 'rgba(101, 163, 13, 0.55)',
    bgBadge: 'from-lime-500 to-green-700',
  },
  {
    id: 'pineapple',
    name: 'Abacaxi',
    juiceColor: '#eab308',
    secondaryColor: '#fde047',
    pulpColor: '#15803d',
    glowColor: 'rgba(234, 179, 8, 0.55)',
    bgBadge: 'from-amber-400 to-yellow-600',
  },
  {
    id: 'peach',
    name: 'Pêssego',
    juiceColor: '#fb7185',
    secondaryColor: '#fdba74',
    pulpColor: '#fff1f2',
    glowColor: 'rgba(251, 113, 133, 0.55)',
    bgBadge: 'from-pink-400 to-orange-400',
  },
  {
    id: 'cherry',
    name: 'Cereja',
    juiceColor: '#be123c',
    secondaryColor: '#f43f5e',
    pulpColor: '#4ade80',
    glowColor: 'rgba(190, 18, 60, 0.55)',
    bgBadge: 'from-red-600 to-rose-800',
  },
  {
    id: 'mango',
    name: 'Manga',
    juiceColor: '#f59e0b',
    secondaryColor: '#ef4444',
    pulpColor: '#fef3c7',
    glowColor: 'rgba(245, 158, 11, 0.55)',
    bgBadge: 'from-amber-500 to-rose-500',
  },
  {
    id: 'dragonfruit',
    name: 'Pitaya',
    juiceColor: '#db2777',
    secondaryColor: '#f472b6',
    pulpColor: '#fdf2f8',
    glowColor: 'rgba(219, 39, 119, 0.55)',
    bgBadge: 'from-fuchsia-500 to-pink-600',
  },
];

export const FRUIT_MAP: Record<FruitId, FruitDefinition> = ALL_FRUITS.reduce(
  (acc, fruit) => {
    acc[fruit.id] = fruit;
    return acc;
  },
  {} as Record<FruitId, FruitDefinition>
);
