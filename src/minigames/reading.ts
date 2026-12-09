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

const SYLLABLE_OPTIONS = [...new Set(SYLLABLES.flat())];

function missingSyllable(syllables: readonly string[], missing: number): ReadingTask {
  const word = syllables.join('');
  return {
    word: word.toLowerCase(),
    picture: wordPicture(word),
    answer: syllables[missing],
    options: SYLLABLE_OPTIONS,
    beginning: syllables.slice(0, missing).join(' '),
    ending: syllables.slice(missing + 1).join(' '),
  };
}

const WORDS = SYLLABLES.map((syllables, i) => missingSyllable(syllables, i % 2 === 0 ? 0 : syllables.length - 1));
const MORE_WORDS = SYLLABLES.flatMap((syllables, i) => {
  const otherEnd = missingSyllable(syllables, i % 2 === 0 ? syllables.length - 1 : 0);
  return syllables.length === 3 ? [otherEnd, missingSyllable(syllables, 1)] : [otherEnd];
});

export function readingRound(round: number, start: number) {
  const rand = mulberry32(Math.floor(start * 2 ** 32));
  const letters = shuffle(LETTERS, rand);
  const words = [...shuffle(WORDS, rand), ...shuffle(MORE_WORDS, rand)];
  const index = round % 3;
  const group = Math.floor(round / 3);
  const syllable = round >= 3 && index !== 0;
  const task = syllable
    ? words[((group - 1) * 2 + index - 1) % words.length]
    : letters[(round < 3 ? index : group + 2) % letters.length];
  const distractors = shuffle(task.options.filter((option) => option !== task.answer), rand).slice(0, 2);
  return { ...task, syllable, choices: shuffle([task.answer, ...distractors], rand) };
}
