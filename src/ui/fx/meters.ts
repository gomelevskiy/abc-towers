import { MAX_ENERGY, growth, stageOf } from '../../pet/pet';

/** Сердечко энергии: lose — его потратил уровень, gain — его наполнила еда; оба анимируются. */
export type HeartState = 'full' | 'empty' | 'gain' | 'lose';

/** Сердечки от значения from к value (по умолчанию без изменения). */
export function heartStates(value: number, from: number = value): HeartState[] {
  return Array.from({ length: MAX_ENERGY }, (_, i) => {
    if (i < value) return i < from ? 'full' : 'gain';
    return i < from ? 'lose' : 'empty';
  });
}

/** С какой доли начинает заполняться шкала роста: со старой, а если этап сменился — с нуля нового этапа. */
export function barStart(fromXp: number, xp: number): number {
  return stageOf(fromXp) === stageOf(xp) ? growth(fromXp).fill : 0;
}
