/**
 * Согласные, которые можно тянуть: «Ммм-А» сливается в слог без паузы (§4.5).
 * На слоговой поляне (район 6) слоги — только с ними.
 */
export const CONTINUANTS: readonly string[] = ['М', 'Н', 'Л', 'Р', 'С', 'Ш', 'Х'];

/** Взрывные согласные азбуки: в слогах появляются с района 7 (§4.6). */
export const PLOSIVES: readonly string[] = ['К', 'Т'];

/** Все согласные азбуки. */
export const CONSONANTS: readonly string[] = [...CONTINUANTS, ...PLOSIVES];

/** Гласные районов 1–5. */
export const VOWELS: readonly string[] = ['А', 'У', 'О', 'Ы', 'Э', 'И'];

const isPair = (s: string, consonants: readonly string[]) =>
  s.length === 2 && consonants.includes(s[0]) && VOWELS.includes(s[1]);

/** Слог-склад (§4.6): согласная азбуки, затем гласная. */
export function isSyllable(s: string): boolean {
  return isPair(s, CONSONANTS);
}

/** Слог для слияния на поляне (§4.5): протяжная согласная, затем гласная. */
export function isDrawnOut(s: string): boolean {
  return isPair(s, CONTINUANTS);
}
