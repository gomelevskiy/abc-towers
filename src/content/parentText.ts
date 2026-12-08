import type { Color, CompareMode, Level, Quiz, Task } from '../core/types';
import { hasArch, type Reason } from '../core/tasks';
import { solve } from '../core/solver';
import { countCards, minCards } from '../core/deck';

/**
 * Короткие подсказки для взрослого (решение 2026-12-01, спека §2): ребёнок их не читает.
 * Чистый модуль без React — тексты легко тестировать.
 */

/** Русское склонение числительного: [1 яблочко, 2–4 яблочка, 5 яблочек]. */
export function plural(n: number, forms: readonly [string, string, string]): string {
  const m100 = n % 100;
  const m10 = n % 10;
  if (m100 >= 11 && m100 <= 14) return forms[2];
  if (m10 === 1) return forms[0];
  if (m10 >= 2 && m10 <= 4) return forms[1];
  return forms[2];
}

const APPLES: [string, string, string] = ['яблочко', 'яблочка', 'яблочек'];
const COLOR_NAME: Record<Color, string> = { red: 'красный', blue: 'синий', yellow: 'жёлтый' };

const FIX = 'Почини дорожку: нажми на неверную стрелку в ленте внизу и выбери новое направление.';
/** Когда у уровня есть ещё и своё задание — в одну строку с ним помещается только короткая фраза. */
const FIX_SHORT = 'Почини дорожку: нажми неверную стрелку внизу.';
const KEY = 'Сначала возьми ключик.';
const REPEAT = 'Можно использовать кнопку повтора.';
const SHI = 'ШИ читается как [шы].';
/** «Угадай-поляна» (§4.7): герой не назван — им может быть не только пони. */
const PREDICT = 'Прочитай программу: где она закончится? Нажми эту клетку, потом ▶.';
const CHOOSE = 'Какая программа ведёт по дорожке до замка? Нажми на неё.';
const FRAME = 'Стрелки в рамке повторяются.';
/** «Корзинка карточек» (§4.8). */
const ARCH = 'Пройди через арку, потом к замку.';
const ARCH_SHORT = 'По пути пройди через арку.';
const DECK_EXACT = 'Стрелок в корзинке ровно столько, сколько нужно. Построй дорожку из них.';
const DECK_SPARE = 'Построй дорожку из стрелок в корзинке. Одна стрелка лишняя.';
const DECK = 'Построй дорожку из стрелок в корзинке.';
const DECK_EXACT_SHORT = 'Стрелки — из корзинки.';
const DECK_SPARE_SHORT = 'Стрелки — из корзинки, одна лишняя.';
const DECK_REPEAT = 'Повтор — тоже карточка.';
/** Колода с 🔁 вместе с заданием: одной короткой фразой, чтобы строка помещалась в одну линию. */
const DECK_REPEAT_SHORT = 'Стрелки и повтор — из корзинки.';
/** «Счётная поляна» (§4.9). */
const COMPARE_WORD: Record<CompareMode, string> = { more: 'больше', less: 'меньше', same: 'столько же' };
const DOTS: Record<number, string> = { 1: 'одна точка', 2: 'две точки', 3: 'три точки' };
/** «Шагомер» (§4.10): как класть карточку «стрелка с числом» и за что звёзды. */
const STEPS = 'Нажми стрелку, потом число шагов. Чем меньше карточек, тем лучше.';
const STEPS_SHORT = 'Стрелка, потом число шагов.';
/** «Волшебная коробка» (§4.11): коробка закрыта / лента закрыта / наполнить обе. */
const BOX_FIXED = 'Карточка 🎁 повторяет стрелки из коробки. Положи 🎁 на ленту, сколько нужно.';
const BOX_FILL = 'Положи стрелки в коробку. Карточка 🎁 повторяет их.';
const BOX_BOTH = 'Нажми на коробку, положи в неё стрелки, на ленту — 🎁. Меньше карточек — лучше.';
const BOX_SHORT = 'Стрелки — в коробку, на ленту — 🎁.';
/** «Если-поляна» (§4.12): цветок и мост / камень и яма / правила по цвету. Каждая строка короче 80 знаков. */
const MEADOW_FLOWER = 'Наступи на цветок — мост того же цвета опустится. Потом иди к замку.';
const MEADOW_STONE = 'Толкни камень в яму — получится мостик. Потом иди к замку.';
const MEADOW_RULES = 'Первая карточка — куда идти. Цветные — куда свернуть на такой клетке.';
/** Дольше — родителю не прочитать между попытками. */
const MAX_LEN = 110;

function taskSentence(task: Task): string {
  switch (task.type) {
    case 'reach':
      return 'Построй дорожку до замка.';
    case 'deliverLetter':
      return `Привези в замок букву ${task.letter}. Другие буквы не бери.`;
    case 'firstSound':
      return `Привези картинку, которая начинается на звук ${task.letter}. Лишнее не бери.`;
    case 'countApples':
      return `Собери ровно ${task.count} ${plural(task.count, APPLES)} и иди в замок.`;
    case 'buildWord':
      return `Собери слово ${task.word}: буквы по порядку, лишних не бери.`;
    case 'pattern': {
      // Последний цвет на значке — «?»: его надо догадаться.
      const shown = task.colors.slice(0, -1).map((c) => COLOR_NAME[c]);
      return `Продолжи узор: собери цветочки по порядку — ${[...shown, '?'].join(', ')}`;
    }
    case 'syllable':
      return `Собери слог ${task.syllable}: сначала ${task.syllable[0]}, потом ${task.syllable.slice(1)}.`;
    case 'readWord': {
      const text = `Собери слово ${task.syllables.join('')} из слогов: ${task.syllables.join(', потом ')}.`;
      // ШИ пишется с И, а читается твёрдо — взрослому стоит произнести [шы].
      return task.syllables.includes('ШИ') ? `${text} ${SHI}` : text;
    }
    case 'collectInOrder':
      return task.count === 2
        ? 'Собери ягодки по порядку: одна точка, потом две — и в замок.'
        : 'Собери ягодки по порядку: одна точка, две, три — и в замок.';
    case 'digitOrder': {
      const row = task.row.map((n) => (n === task.gap ? '…' : String(n))).join(', ');
      if (task.gap !== undefined) return `Какой цифры не хватает: ${row}? Возьми её — и в замок.`;
      const down = task.row.length > 1 && task.row[0] > task.row[1];
      return down ? `Обратный счёт: собери цифры ${row} — и в замок.` : `Собери цифры по порядку: ${row} — и в замок.`;
    }
    case 'compare':
      return task.mode === 'same'
        ? 'Пройди через корзинку, где яблок столько же, сколько на значке, — и в замок.'
        : `Пройди через корзинку, где яблок ${COMPARE_WORD[task.mode]}, — и в замок.`;
  }
}

/** Сколько карт колоды лишние: колода минус наименьший набор карт кратчайшего решения; null — колоды нет или решения нет. */
function deckSpare(level: Level): number | null {
  if (!level.deck) return null;
  const sol = solve(level);
  const used = sol && minCards(sol, countCards(level.deck));
  return used === null || used === undefined ? null : level.deck.length - used;
}

function quizText(quiz: Quiz): string {
  const programs = quiz.kind === 'predict' ? [quiz.program] : quiz.cards;
  const base = quiz.kind === 'predict' ? PREDICT : CHOOSE;
  const framed = programs.some((p) => p.some((b) => b.kind === 'repeat'));
  return framed && base.length + FRAME.length < MAX_LEN ? `${base} ${FRAME}` : base;
}

/** «Если-поляна» (§4.12): одна строка по механике уровня. */
function meadowText(level: Level): string {
  const m = level.meadow!;
  if (m.paint?.length) return MEADOW_RULES;
  return m.stones?.length ? MEADOW_STONE : MEADOW_FLOWER;
}

/** Что делать на уровне, одной-двумя фразами. */
export function taskText(level: Level): string {
  if (level.quiz) return quizText(level.quiz);
  if (level.meadow) return meadowText(level);
  const key = level.locked ? `${KEY} ` : '';
  const reach = level.task.type === 'reach';
  const arch = hasArch(level.items);
  // Ягодки вместе с колодой — короткой фразой: вся строка должна помещаться в одну линию.
  const sentence =
    level.deck && level.task.type === 'collectInOrder'
      ? `Ягодки по порядку: ${level.task.count === 2 ? 'одна точка, потом две' : 'одна точка, две, три'}.`
      : taskSentence(level.task);
  let body = level.preset ? (reach ? FIX : `${FIX_SHORT} ${sentence}`) : sentence;
  if (arch) body = reach && !level.preset ? ARCH : `${body} ${ARCH_SHORT}`;
  let base = `${key}${body}`;
  const append = (extra: string) => {
    if (`${base} ${extra}`.length <= MAX_LEN) base = `${base} ${extra}`;
  };
  if (level.deck) {
    const spare = deckSpare(level);
    const repeat = level.deck.includes('repeat');
    if (reach && !arch && !key && !level.preset) {
      base = spare === 0 ? DECK_EXACT : spare === 1 ? DECK_SPARE : DECK;
      if (repeat) append(DECK_REPEAT);
    } else if (repeat && spare === 0) append(DECK_REPEAT_SHORT);
    else {
      append(spare === 0 ? DECK_EXACT_SHORT : spare === 1 ? DECK_SPARE_SHORT : DECK);
      if (repeat) append(DECK_REPEAT);
    }
  }
  if (level.allowRepeat) append(REPEAT);
  if (level.stepCounts) {
    if (reach && !key) return STEPS;
    append(STEPS_SHORT);
  }
  if (level.box) {
    const plain = level.box.fixed ? BOX_FIXED : level.box.main ? BOX_FILL : BOX_BOTH;
    if (reach && !key) return plain;
    append(level.box.fixed || level.box.main ? plain : BOX_SHORT);
  }
  return base;
}

/** Исход прогона, который не засчитан: причина задания, тупик, сломанная стрелка «почини дорожку» или промах «угадай-поляны». */
export type FailOutcome =
  | Reason
  | { kind: 'deadEnd' }
  | { kind: 'brokenArrow' }
  /** «Угадай-поляна»: герой остановился не на метке / карточка увела с дорожки (§4.7). */
  | { kind: 'wrongGuess' }
  | { kind: 'wrongCard' }
  /** «Шагомер» (§4.10): на карточке шагов больше, чем клеток, — герой упёрся / прошёл мимо замка. */
  | { kind: 'overstep' }
  | { kind: 'pastCastle' }
  /** «Волшебная коробка» (§4.11): программа увела в стену / мимо замка. */
  | { kind: 'giftBlocked' }
  | { kind: 'giftPast' }
  /** «Если-поляна» (§4.12): мост поднят, камень некуда толкнуть, яма пуста; по правилам — упёрлись, круг, нет старта. */
  | { kind: 'bridgeUp' }
  | { kind: 'stoneStuck' }
  | { kind: 'pitEmpty' }
  | { kind: 'ruleBump' }
  | { kind: 'ruleLoop' }
  | { kind: 'noStart' };

/** Сколько приехало букв/слогов относительно нужного: недобор (префикс), перебор или не тот порядок. */
function sequenceFail(got: readonly string[], want: readonly string[], noun: { one: string; many: string; gen: string }): string {
  const isPrefix = got.length < want.length && got.every((x, i) => x === want[i]);
  if (got.length === 0) return `Не собрали ни ${noun.gen}.`;
  if (isPrefix) return `Не хватает ${noun.one} ${want[got.length]}.`;
  const startsRight = want.every((x, i) => x === got[i]);
  if (got.length > want.length && startsRight) return `Лишние ${noun.many}.`;
  return `${noun.many[0].toUpperCase()}${noun.many.slice(1)} не по порядку.`;
}

export function failText(outcome: FailOutcome): string {
  switch (outcome.kind) {
    case 'missingLetter':
      return `Не хватает буквы ${outcome.want}.`;
    case 'wrongLetter':
      return `Пони взяла лишнюю букву ${outcome.got}.`;
    case 'missingPicture':
      return `Не хватает картинки на звук ${outcome.want}.`;
    case 'wrongPicture':
      return `Пони взяла картинку не на тот звук — нужен звук ${outcome.want}.`;
    case 'wrongWord':
      return sequenceFail([...outcome.got], [...outcome.want], { one: 'буквы', many: 'буквы', gen: 'одной буквы' });
    case 'wrongCount':
      return outcome.got === 0
        ? `Яблочки не собраны, а нужно ${outcome.want}.`
        : `Собрали ${outcome.got} ${plural(outcome.got, APPLES)}, а нужно ${outcome.want}.`;
    case 'wrongPattern':
      return 'Цветочки не те или не по порядку.';
    case 'wrongSyllables':
      return sequenceFail(outcome.got, outcome.want, { one: 'слога', many: 'слоги', gen: 'одного слога' });
    case 'locked':
      return 'Ворота закрыты — нужен ключик.';
    case 'wrongOrder': {
      const want = Array.from({ length: outcome.want }, (_, i) => i + 1);
      const { got } = outcome;
      if (got.length === 0) return 'Ягодки не собраны.';
      const startsRight = got.every((d, i) => d === want[i]);
      if (startsRight && got.length < want.length) return `Не хватает ягодки, где ${DOTS[want[got.length]] ?? 'больше точек'}.`;
      if (got.length > want.length && want.every((d, i) => d === got[i])) return 'Лишняя ягодка.';
      return 'Ягодки не по порядку — сначала та, где меньше точек.';
    }
    case 'arch':
      return 'Замок откроется, только если пройти через арку.';
    case 'wrongDigits': {
      const { got, want, gap } = outcome;
      const startsRight = got.every((n, i) => n === want[i]);
      if (got.length > want.length && want.every((n, i) => n === got[i])) return 'Лишняя цифра.';
      if (gap) return got.length === 0 ? 'Не взяли цифру, которой не хватает в ряду.' : 'Не та цифра — посчитайте ряд по порядку.';
      if (got.length === 0) return 'Цифры не собраны.';
      if (startsRight) return `Не хватает цифры ${want[got.length]}.`;
      return `Цифры не по порядку — нужно ${want.join(', ')}.`;
    }
    case 'wrongBasket':
      if (outcome.got.length === 0) return 'Не прошли ни через одну корзинку.';
      // Первая корзинка не та — это главное; «только одна» — когда первая верная, а за ней ещё одна.
      if (outcome.got[0] !== outcome.want) {
        const where = outcome.mode === 'same' ? 'столько же, сколько на значке' : COMPARE_WORD[outcome.mode];
        return `Не та корзинка — посчитайте яблоки: где их ${where}?`;
      }
      return 'Нужна только одна корзинка.';
    case 'deadEnd':
      return 'Дорожка не дошла до замка.';
    case 'brokenArrow':
      return 'Дальше пути нет — поменяй неверную стрелку.';
    case 'wrongGuess':
      return 'Не там. Пройдите программу пальцем по полю, шаг за шагом.';
    case 'wrongCard':
      return 'Эта программа уводит с дорожки — выбери другую.';
    case 'overstep':
      return 'Шагов больше, чем клеток, — дальше пути нет. Посчитайте клетки ещё раз.';
    case 'pastCastle':
      return 'Прошли мимо замка: шагов слишком много. Посчитайте клетки до замка.';
    case 'giftBlocked':
      return 'Дальше пути нет. Проверьте стрелки в коробке и на ленте.';
    case 'giftPast':
      return 'Прошли мимо замка. Проверьте, сколько 🎁 на ленте и что в коробке.';
    case 'bridgeUp':
      return 'Мост поднят. Сначала наступи на цветок его цвета.';
    case 'stoneStuck':
      return 'Камень некуда толкнуть — там стена.';
    case 'pitEmpty':
      return 'Яма пустая. Сначала столкни в неё камень.';
    case 'ruleBump':
      return 'Упёрлись. Проверьте стрелку у мигающей карточки.';
    case 'ruleLoop':
      return 'Пошли по кругу. Поменяйте стрелку у одного из цветов.';
    case 'noStart':
      return 'Нужна первая карточка: куда идти.';
  }
}
