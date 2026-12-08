import type { Hero, PetColor } from '../pet/pet';

/**
 * Экран яйца в два шага (§7.2): сначала герой, затем яйцо его цвета; chosen — яйцо выбрано, идёт превращение.
 * since — когда открылся шаг (мс, как performance.now / Date.now): по нему гасится двойной тап.
 */
export type EggPick =
  | { step: 'hero'; since: number }
  | { step: 'egg'; hero: Hero; since: number }
  | { step: 'chosen'; hero: Hero; color: PetColor };

/** now — время нажатия. */
export type EggAction =
  | { type: 'hero'; hero: Hero; now: number }
  | { type: 'egg'; color: PetColor; now: number }
  | { type: 'back'; now: number };

/**
 * Сколько после смены шага нажатия по новому шагу не считаются: второй тап двойного нажатия по герою
 * пришёлся бы на яйцо, которое появилось под пальцем.
 */
export const EGG_GUARD_MS = 400;

export const EGG_START: EggPick = { step: 'hero', since: -Infinity };

const fresh = (state: { since: number }, now: number) => now - state.since < EGG_GUARD_MS;

/** Нажатия не по порядку и сразу после смены шага ничего не меняют; после выбора яйца назад не вернуться. */
export function eggPick(state: EggPick, action: EggAction): EggPick {
  switch (action.type) {
    case 'hero':
      return state.step === 'hero' && !fresh(state, action.now) ? { step: 'egg', hero: action.hero, since: action.now } : state;
    case 'egg':
      return state.step === 'egg' && !fresh(state, action.now) ? { step: 'chosen', hero: state.hero, color: action.color } : state;
    case 'back':
      return state.step === 'egg' ? { step: 'hero', since: action.now } : state;
  }
}
