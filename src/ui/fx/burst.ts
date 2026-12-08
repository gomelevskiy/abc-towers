export type PieceShape = 'square' | 'circle' | 'strip';

/** Кусочек конфетти: x, y — куда он долетит (доли радиуса разлёта, от −1 до 1), delay — задержка в мс. */
export interface Piece {
  x: number;
  y: number;
  rotate: number;
  color: string;
  shape: PieceShape;
  delay: number;
}

/** Цвета радуги, как у тропинки на карте. */
export const CONFETTI_COLORS = ['#f87171', '#fbbf24', '#4ade80', '#60a5fa', '#c084fc', '#f472b6'];
const SHAPES: PieceShape[] = ['square', 'circle', 'strip'];

/** Разлёт из одной точки во все стороны: салют и конфетти победы (§3.3). rand — источник случайности [0, 1). */
export function burst(count: number, rand: () => number = Math.random): Piece[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = rand() * Math.PI * 2;
    const reach = 0.4 + rand() * 0.6;
    return {
      x: Math.cos(angle) * reach,
      y: Math.sin(angle) * reach,
      rotate: Math.round(rand() * 720 - 360),
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      shape: SHAPES[i % SHAPES.length],
      delay: Math.round(rand() * 300),
    };
  });
}
