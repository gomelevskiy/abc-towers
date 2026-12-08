import type { PictureId } from './alphabet';

/** Картинки слов «прочитай слово» (§4.5): картинка видна на значке, слово складывается из плашек под ней. */
export const WORD_PICTURES: Record<string, PictureId> = {
  МАМА: 'mama',
  ЛУНА: 'moon',
  ЛИСА: 'fox',
  // Район 7 «Слова из слогов» (§4.6).
  НОТА: 'note',
  РУКА: 'hand',
  МУХА: 'fly',
  ШАРЫ: 'balloons',
  МАЛИНА: 'raspberry',
  МАШИНА: 'car',
  СОРОКА: 'magpie',
};

export function wordPicture(word: string): PictureId {
  const id = WORD_PICTURES[word];
  if (!id) throw new Error(`No picture for word: ${word}`);
  return id;
}
