export type Stars = 1 | 2 | 3;

/** Уровень с 🔁: на 3 звезды нужно использовать повтор (§3.6). */
export interface RepeatRule {
  usedRepeat: boolean;
}

/**
 * pathLength — длина раскрытой дорожки (шаги пони), shortest — кратчайшее решение солвера.
 * На уровне с повтором без 🔁 — не больше 2 звёзд.
 */
export function starsFor(pathLength: number, shortest: number, repeat?: RepeatRule): Stars {
  const base: Stars = pathLength <= shortest ? 3 : pathLength <= shortest + 2 ? 2 : 1;
  if (repeat && !repeat.usedRepeat && base === 3) return 2;
  return base;
}

/** «Почини дорожку» (§4.3): 3 — починка одной правкой, иначе 2. */
export function fixStars(edits: number): Stars {
  return edits <= 1 ? 3 : 2;
}

/** «Угадай-поляна» (§4.7): 3 — с первой попытки, 2 — со второй, 1 — дальше. */
export function attemptStars(attempt: number): Stars {
  return attempt <= 1 ? 3 : attempt === 2 ? 2 : 1;
}
