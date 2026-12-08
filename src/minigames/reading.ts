import { ALPHABET, type PictureId } from '../content/alphabet';
import { wordPicture } from '../content/words';
import { mulberry32, shuffle } from './rng';

interface ReadingTask {
  word: string;
  picture: PictureId;
  answer: string;
  options: readonly string[];
  ending?: string;
  beginning?: string;
}

const LETTERS: ReadingTask[] = ALPHABET.filter(({ letter, word }) => word.toUpperCase().startsWith(letter))
  .map(({ letter, word, picture }) => ({ word, picture, answer: letter, options: ['А', 'У', 'М', 'С', 'Л', 'К', 'Ш', 'И'] }));

const SYLLABLES = [
  ['МА', 'МА'], ['ЛУ', 'НА'], ['ЛИ', 'СА'], ['НО', 'ТА'], ['РУ', 'КА'], ['МУ', 'ХА'],
  ['ША', 'РЫ'], ['МА', 'ЛИ', 'НА'], ['МА', 'ШИ', 'НА'], ['СО', 'РО', 'КА'],
] as const;

const WORDS: ReadingTask[] = SYLLABLES.map((syllables, i) => {
  const missing = i % 2 === 0 ? 0 : syllables.length - 1;
  const word = syllables.join('');
  return {
    word: word.toLowerCase(),
    picture: wordPicture(word),
    answer: syllables[missing],
    options: ['МА', 'ЛУ', 'НА', 'ЛИ', 'СА', 'РУ', 'ХА', 'ША', 'КА'],
    beginning: syllables.slice(0, missing).join(' '),
    ending: syllables.slice(missing + 1).join(' '),
  };
});

export function readingRound(round: number, start: number) {
  const rand = mulberry32(Math.floor(start * 2 ** 32));
  const letters = shuffle(LETTERS, rand);
  const words = shuffle(WORDS, rand);
  const index = round % 3;
  const group = Math.floor(round / 3);
  const syllable = round >= 3 && index !== 0;
  const task = syllable
    ? words[((group - 1) * 2 + index - 1) % words.length]
    : letters[(round < 3 ? index : group + 2) % letters.length];
  const distractors = shuffle(task.options.filter((option) => option !== task.answer), rand).slice(0, 2);
  return { ...task, syllable, choices: shuffle([task.answer, ...distractors], rand) };
}
