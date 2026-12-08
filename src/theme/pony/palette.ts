import type { PetColor } from '../../pet/pet';
import type { PonyColors } from './Pony';

/** Шёрстка и грива для каждого цвета яйца (§7). Яйцо — цвета шёрстки, пятнышки — цвета гривы. */
export const PET_PALETTE: Record<PetColor, PonyColors> = {
  pink: { body: '#fbcfe8', mane: '#a78bfa' },
  violet: { body: '#ddd6fe', mane: '#f472b6' },
  sky: { body: '#bae6fd', mane: '#6366f1' },
  mint: { body: '#bbf7d0', mane: '#0ea5e9' },
  sun: { body: '#fef08a', mane: '#f97316' },
  peach: { body: '#fed7aa', mane: '#e11d48' },
};
