import type { FeedOutcome, Food } from '../../pet/pet';
import type { PonyMood } from '../../theme/pony/Pony';

/** Ответ пони в домике (§7), без звука: настроение на ms, летит ли еда ко рту, вспыхивают ли сердечки. */
export interface Reaction {
  mood: PonyMood;
  ms: number;
  fly: boolean;
  burst: boolean;
}

/** tap — нажали на пони; иначе — итог кормления. null — ничего не происходит. */
export function reaction(outcome: FeedOutcome | 'tap', food?: Food): Reaction | null {
  switch (outcome) {
    case 'tap':
      return { mood: 'laugh', ms: 1200, fly: false, burst: false };
    case 'ate':
      // Яблочко — радость сильнее: пони смеётся, вокруг вспыхивают сердечки.
      return food === 'apple'
        ? { mood: 'laugh', ms: 1200, fly: true, burst: true }
        : { mood: 'eat', ms: 900, fly: true, burst: false };
    case 'full':
      return { mood: 'no', ms: 800, fly: false, burst: false };
    case 'noFood':
      return null;
  }
}
