export type PictureId =
  | 'watermelon' | 'duck' | 'cloud' | 'cheese' | 'eskimo'
  | 'ball' | 'sun' | 'hamster' | 'balloon' | 'moon'
  | 'note' | 'fish' | 'cat' | 'cake' | 'needle'
  /** Картинки слов района 6 (§4.5), не букв. */
  | 'mama' | 'fox'
  /** Картинки слов района 7 (§4.6). */
  | 'hand' | 'fly' | 'balloons' | 'raspberry' | 'car' | 'magpie';

export interface LetterInfo {
  letter: string;
  district: number;
  picture: PictureId;
  /** Слово-картинка азбуки — его называет родитель: «А — арбуз». */
  word: string;
}

export const ALPHABET: LetterInfo[] = [
  { letter: 'А', district: 1, picture: 'watermelon', word: 'арбуз' },
  { letter: 'У', district: 1, picture: 'duck', word: 'утка' },
  { letter: 'О', district: 1, picture: 'cloud', word: 'облако' },
  { letter: 'Ы', district: 2, picture: 'cheese', word: 'сыр' },
  { letter: 'Э', district: 2, picture: 'eskimo', word: 'эскимо' },
  { letter: 'М', district: 2, picture: 'ball', word: 'мяч' },
  { letter: 'С', district: 3, picture: 'sun', word: 'солнце' },
  { letter: 'Х', district: 3, picture: 'hamster', word: 'хомяк' },
  { letter: 'Ш', district: 3, picture: 'balloon', word: 'шар' },
  { letter: 'Л', district: 4, picture: 'moon', word: 'луна' },
  { letter: 'Н', district: 4, picture: 'note', word: 'нота' },
  { letter: 'Р', district: 4, picture: 'fish', word: 'рыба' },
  { letter: 'К', district: 5, picture: 'cat', word: 'кот' },
  { letter: 'Т', district: 5, picture: 'cake', word: 'торт' },
  { letter: 'И', district: 5, picture: 'needle', word: 'игла' },
];

const BY_LETTER = new Map(ALPHABET.map((l) => [l.letter, l]));

export function letterInfo(letter: string): LetterInfo {
  const info = BY_LETTER.get(letter);
  if (!info) throw new Error(`Unknown letter: ${letter}`);
  return info;
}
