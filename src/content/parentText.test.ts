import { describe, expect, it } from 'vitest';
import { failText, plural, taskText } from './parentText';
import { LEVELS } from './levels';
import { makeLevel } from '../core/fixtures';
import type { Reason } from '../core/tasks';
import type { Level, Task } from '../core/types';
import type { Block } from '../core/program';

const text = (task: Task, over = {}) => taskText(makeLevel({ task, ...over }));

describe('plural', () => {
  const f: [string, string, string] = ['яблочко', 'яблочка', 'яблочек'];
  it.each([
    [1, 'яблочко'], [2, 'яблочка'], [4, 'яблочка'], [5, 'яблочек'], [11, 'яблочек'], [21, 'яблочко'], [0, 'яблочек'],
  ])('%i -> %s', (n, w) => expect(plural(n, f)).toBe(w));
});

describe('taskText', () => {
  it('reach', () => expect(text({ type: 'reach' })).toBe('Построй дорожку до замка.'));
  it('deliverLetter', () =>
    expect(text({ type: 'deliverLetter', letter: 'А' })).toBe('Привези в замок букву А. Другие буквы не бери.'));
  it('firstSound', () =>
    expect(text({ type: 'firstSound', letter: 'С' })).toBe('Привези картинку, которая начинается на звук С. Лишнее не бери.'));
  it('countApples plurals', () => {
    expect(text({ type: 'countApples', count: 1 })).toBe('Собери ровно 1 яблочко и иди в замок.');
    expect(text({ type: 'countApples', count: 3 })).toBe('Собери ровно 3 яблочка и иди в замок.');
    expect(text({ type: 'countApples', count: 5 })).toBe('Собери ровно 5 яблочек и иди в замок.');
  });
  it('buildWord', () =>
    expect(text({ type: 'buildWord', word: 'МАМА' })).toBe('Собери слово МАМА: буквы по порядку, лишних не бери.'));
  it('pattern names colours and hides the last one', () =>
    expect(text({ type: 'pattern', colors: ['red', 'blue', 'red', 'blue'] })).toBe(
      'Продолжи узор: собери цветочки по порядку — красный, синий, красный, ?',
    ));
  it('pattern yellow', () => expect(text({ type: 'pattern', colors: ['yellow', 'red', 'yellow'] })).toContain('жёлтый, красный, ?'));
  it('syllable', () => expect(text({ type: 'syllable', syllable: 'МА' })).toBe('Собери слог МА: сначала М, потом А.'));
  it('readWord', () =>
    expect(text({ type: 'readWord', syllables: ['ЛУ', 'НА'] })).toBe('Собери слово ЛУНА из слогов: ЛУ, потом НА.'));
  it('readWord with three syllables', () =>
    expect(text({ type: 'readWord', syllables: ['А', 'Б', 'В'] })).toBe('Собери слово АБВ из слогов: А, потом Б, потом В.'));
  it('locked prefix', () =>
    expect(text({ type: 'reach' }, { locked: true })).toBe('Сначала возьми ключик. Построй дорожку до замка.'));
  it('preset reach: fix text only', () =>
    expect(text({ type: 'reach' }, { preset: ['up'] })).toBe(
      'Почини дорожку: нажми на неверную стрелку в ленте внизу и выбери новое направление.',
    ));
  it('preset with a task adds the task text', () =>
    expect(text({ type: 'countApples', count: 2 }, { preset: ['up'] })).toBe('Почини дорожку: нажми неверную стрелку внизу. Собери ровно 2 яблочка и иди в замок.'));
  it('allowRepeat appended when short', () =>
    expect(text({ type: 'reach' }, { allowRepeat: true })).toBe('Построй дорожку до замка. Можно использовать кнопку повтора.'));
  it('allowRepeat dropped when too long', () =>
    expect(text({ type: 'firstSound', letter: 'С' }, { allowRepeat: true, locked: true })).not.toContain('🔁'));
});

describe('taskText: guess meadow (§4.7)', () => {
  const arrow: Block = { kind: 'dir', dir: 'right' };
  const frame: Block = { kind: 'repeat', pattern: ['right', 'up'], times: 2 };
  const quiz = (q: Level['quiz']) => taskText(makeLevel({ quiz: q }));

  it('predict', () =>
    expect(quiz({ kind: 'predict', program: [arrow, arrow] })).toBe(
      'Прочитай программу: где она закончится? Нажми эту клетку, потом ▶.',
    ));
  it('chooseProgram', () =>
    expect(quiz({ kind: 'chooseProgram', cards: [[arrow], [arrow, arrow]] })).toBe(
      'Какая программа ведёт по дорожке до замка? Нажми на неё.',
    ));
  it('explains the frame when a program repeats', () => {
    expect(quiz({ kind: 'predict', program: [frame] })).toMatch(/ Стрелки в рамке повторяются\.$/);
    expect(quiz({ kind: 'chooseProgram', cards: [[arrow], [frame]] })).toMatch(/ Стрелки в рамке повторяются\.$/);
  });
  it('names no hero: the pony may become a dragon', () => {
    for (const t of [quiz({ kind: 'predict', program: [frame] }), quiz({ kind: 'chooseProgram', cards: [[frame]] })]) {
      expect(t).not.toMatch(/пони|единорог/i);
    }
  });
});

describe('failText', () => {
  const reasons: Reason[] = [
    { kind: 'missingLetter', want: 'А' },
    { kind: 'wrongLetter', got: 'О', want: 'А' },
    { kind: 'missingPicture', want: 'С' },
    { kind: 'wrongPicture', got: 'Л', want: 'С' },
    { kind: 'wrongWord', got: '', want: 'МАМА' },
    { kind: 'wrongWord', got: 'МА', want: 'МАМА' },
    { kind: 'wrongWord', got: 'МАМАА', want: 'МАМА' },
    { kind: 'wrongWord', got: 'АМАМ', want: 'МАМА' },
    { kind: 'wrongCount', got: 4, want: 3 },
    { kind: 'wrongCount', got: 0, want: 3 },
    { kind: 'wrongPattern', want: ['red', 'blue'] },
    { kind: 'wrongSyllables', got: [], want: ['ЛУ', 'НА'] },
    { kind: 'wrongSyllables', got: ['ЛУ'], want: ['ЛУ', 'НА'] },
    { kind: 'wrongSyllables', got: ['НА', 'ЛУ'], want: ['ЛУ', 'НА'] },
    { kind: 'locked' },
  ];
  it.each(reasons)('non-empty for %j', (r) => {
    expect(failText(r).length).toBeGreaterThan(5);
  });
  it('non-empty for dead end and broken arrow', () => {
    expect(failText({ kind: 'deadEnd' })).toBe('Дорожка не дошла до замка.');
    expect(failText({ kind: 'brokenArrow' })).toBe('Дальше пути нет — поменяй неверную стрелку.');
  });
  it('guess meadow: wrong cell and wrong card (§4.7)', () => {
    expect(failText({ kind: 'wrongGuess' })).toBe('Не там. Пройдите программу пальцем по полю, шаг за шагом.');
    expect(failText({ kind: 'wrongCard' })).toBe('Эта программа уводит с дорожки — выбери другую.');
  });
  it('messages', () => {
    expect(failText({ kind: 'wrongLetter', got: 'О', want: 'А' })).toBe('Пони взяла лишнюю букву О.');
    expect(failText({ kind: 'missingLetter', want: 'А' })).toBe('Не хватает буквы А.');
    expect(failText({ kind: 'wrongCount', got: 4, want: 3 })).toBe('Собрали 4 яблочка, а нужно 3.');
    expect(failText({ kind: 'wrongCount', got: 0, want: 3 })).toBe('Яблочки не собраны, а нужно 3.');
    expect(failText({ kind: 'wrongWord', got: 'АМАМ', want: 'МАМА' })).toBe('Буквы не по порядку.');
    expect(failText({ kind: 'locked' })).toBe('Ворота закрыты — нужен ключик.');
  });
});

describe('real levels', () => {
  const by = (id: string) => LEVELS.find((l) => l.id === id)!;
  it('d1-4 deliverLetter', () => expect(taskText(by('d1-4'))).toMatch(/^Привези в замок букву .\. Другие буквы не бери\./));
  it('d2-4 apples', () => expect(taskText(by('d2-4'))).toMatch(/яблоч/));
  it('d3-3 fix the path', () => expect(taskText(by('d3-3'))).toMatch(/^Почини дорожку/));
  it('d5-1 repeat', () => expect(taskText(by('d5-1'))).toBe('Построй дорожку до замка. Можно использовать кнопку повтора.'));
  it('d6-6 readWord', () => expect(taskText(by('d6-6'))).toMatch(/из слогов/));
  it('d7-6 tells the adult that ШИ sounds like [шы]', () =>
    expect(taskText(by('d7-6'))).toBe('Собери слово МАШИНА из слогов: МА, потом ШИ, потом НА. ШИ читается как [шы].'));
  it('d7-5 readWord of three syllables', () =>
    expect(taskText(by('d7-5'))).toBe('Собери слово МАЛИНА из слогов: МА, потом ЛИ, потом НА.'));
  it('every level has a short non-empty text', () => {
    for (const l of LEVELS) {
      const t = taskText(l);
      expect(t.length, l.id).toBeGreaterThan(10);
      expect(t.length, `${l.id}: ${t}`).toBeLessThanOrEqual(110);
    }
  });
});

describe('district 9: deck, berries in order, arch (§4.8)', () => {
  const corner = { cols: 4, rows: 3, start: { x: 0, y: 2 }, castle: { x: 2, y: 1 } };
  const arch = { kind: 'arch' as const, at: { x: 1, y: 0 } };

  it('collectInOrder of two and three berries', () => {
    expect(text({ type: 'collectInOrder', count: 2 })).toBe('Собери ягодки по порядку: одна точка, потом две — и в замок.');
    expect(text({ type: 'collectInOrder', count: 3 })).toBe('Собери ягодки по порядку: одна точка, две, три — и в замок.');
  });

  it('the arch', () => {
    expect(text({ type: 'reach' }, { items: [arch] })).toBe('Пройди через арку, потом к замку.');
    expect(text({ type: 'collectInOrder', count: 2 }, { items: [arch] })).toMatch(/ По пути пройди через арку\.$/);
  });

  it('a deck exactly for the path, with a spare card, with 🔁', () => {
    expect(text({ type: 'reach' }, { ...corner, deck: ['right', 'right', 'up'] })).toBe(
      'Стрелок в корзинке ровно столько, сколько нужно. Построй дорожку из них.',
    );
    expect(text({ type: 'reach' }, { ...corner, deck: ['right', 'right', 'up', 'up'] })).toBe(
      'Построй дорожку из стрелок в корзинке. Одна стрелка лишняя.',
    );
    expect(text({ type: 'reach' }, { ...corner, deck: ['right', 'right', 'up', 'up', 'left'] })).toBe('Построй дорожку из стрелок в корзинке.');
    expect(
      text({ type: 'reach' }, { cols: 4, rows: 4, start: { x: 0, y: 3 }, castle: { x: 3, y: 0 }, deck: ['right', 'up', 'repeat'] }),
    ).toBe('Стрелок в корзинке ровно столько, сколько нужно. Построй дорожку из них. Повтор — тоже карточка.');
  });

  it('combinations shorten the deck sentence and stay short', () => {
    expect(text({ type: 'reach' }, { ...corner, items: [arch], deck: ['up', 'right', 'right', 'down', 'up', 'up'] })).toBe(
      'Пройди через арку, потом к замку. Стрелки — из корзинки, одна лишняя.',
    );
    const t = text(
      { type: 'collectInOrder', count: 3 },
      {
        cols: 4, rows: 4, start: { x: 0, y: 3 }, castle: { x: 3, y: 0 }, deck: ['right', 'up', 'repeat'],
        items: [
          { kind: 'berry', at: { x: 1, y: 3 }, dots: 1 },
          { kind: 'berry', at: { x: 1, y: 2 }, dots: 2 },
          { kind: 'berry', at: { x: 3, y: 1 }, dots: 3 },
        ],
      },
    );
    expect(t).toBe('Ягодки по порядку: одна точка, две, три. Стрелки и повтор — из корзинки.');
  });

  it('fail texts', () => {
    expect(failText({ kind: 'wrongOrder', got: [], want: 3 })).toBe('Ягодки не собраны.');
    expect(failText({ kind: 'wrongOrder', got: [1], want: 3 })).toBe('Не хватает ягодки, где две точки.');
    expect(failText({ kind: 'wrongOrder', got: [2, 1], want: 2 })).toBe('Ягодки не по порядку — сначала та, где меньше точек.');
    expect(failText({ kind: 'wrongOrder', got: [1, 2, 3], want: 2 })).toBe('Лишняя ягодка.');
    expect(failText({ kind: 'arch' })).toBe('Замок откроется, только если пройти через арку.');
  });

  it('names no hero', () => {
    for (const r of [failText({ kind: 'arch' }), text({ type: 'collectInOrder', count: 3 })]) expect(r).not.toMatch(/пони|единорог/i);
  });

  it('every district 9 line fits one line of the hint (≤ 75 characters)', () => {
    for (const l of LEVELS.filter((x) => x.district === 9)) expect(taskText(l).length, `${l.id}: ${taskText(l)}`).toBeLessThanOrEqual(75);
  });
});

describe('district 10: the counting meadow (§4.9)', () => {
  it('digits in order, countdown and a gap', () => {
    expect(text({ type: 'digitOrder', row: [1, 2, 3] })).toBe('Собери цифры по порядку: 1, 2, 3 — и в замок.');
    expect(text({ type: 'digitOrder', row: [1, 2, 3, 4] })).toBe('Собери цифры по порядку: 1, 2, 3, 4 — и в замок.');
    expect(text({ type: 'digitOrder', row: [3, 2, 1] })).toBe('Обратный счёт: собери цифры 3, 2, 1 — и в замок.');
    expect(text({ type: 'digitOrder', row: [1, 2, 3], gap: 2 })).toBe('Какой цифры не хватает: 1, …, 3? Возьми её — и в замок.');
  });

  it('more, less, as many', () => {
    expect(text({ type: 'compare', mode: 'more', apples: 3 })).toBe('Пройди через корзинку, где яблок больше, — и в замок.');
    expect(text({ type: 'compare', mode: 'less', apples: 2 })).toBe('Пройди через корзинку, где яблок меньше, — и в замок.');
    expect(text({ type: 'compare', mode: 'same', apples: 3 })).toBe('Пройди через корзинку, где яблок столько же, сколько на значке, — и в замок.');
  });

  it('fail texts for digits', () => {
    const d = (got: number[], want: number[], gap = false): Reason => ({ kind: 'wrongDigits', got, want, gap });
    expect(failText(d([], [1, 2, 3]))).toBe('Цифры не собраны.');
    expect(failText(d([1, 2], [1, 2, 3]))).toBe('Не хватает цифры 3.');
    expect(failText(d([1, 2, 3, 4], [1, 2, 3]))).toBe('Лишняя цифра.');
    expect(failText(d([1, 2, 3], [3, 2, 1]))).toBe('Цифры не по порядку — нужно 3, 2, 1.');
    expect(failText(d([], [2], true))).toBe('Не взяли цифру, которой не хватает в ряду.');
    expect(failText(d([4], [2], true))).toBe('Не та цифра — посчитайте ряд по порядку.');
    expect(failText(d([2, 4], [2], true))).toBe('Лишняя цифра.');
  });

  it('fail texts for baskets', () => {
    expect(failText({ kind: 'wrongBasket', got: [], want: 3, mode: 'more' })).toBe('Не прошли ни через одну корзинку.');
    expect(failText({ kind: 'wrongBasket', got: [3, 1], want: 3, mode: 'more' })).toBe('Нужна только одна корзинка.');
    // Сначала неверная, потом верная: главное — первая не та.
    expect(failText({ kind: 'wrongBasket', got: [1, 3], want: 3, mode: 'more' })).toBe('Не та корзинка — посчитайте яблоки: где их больше?');
    expect(failText({ kind: 'wrongBasket', got: [1], want: 3, mode: 'more' })).toBe('Не та корзинка — посчитайте яблоки: где их больше?');
    expect(failText({ kind: 'wrongBasket', got: [4], want: 2, mode: 'less' })).toBe('Не та корзинка — посчитайте яблоки: где их меньше?');
    expect(failText({ kind: 'wrongBasket', got: [2], want: 3, mode: 'same' })).toBe(
      'Не та корзинка — посчитайте яблоки: где их столько же, сколько на значке?',
    );
  });

  // Строки района 10 короче двух линий подсказки: на 1024×768 строка в 63 знака занимает меньше половины ширины.
  it('names no hero and every district 10 line fits one line (≤ 80 characters)', () => {
    for (const l of LEVELS.filter((x) => x.district === 10)) {
      expect(taskText(l).length, `${l.id}: ${taskText(l)}`).toBeLessThanOrEqual(80);
      expect(taskText(l)).not.toMatch(/пони|единорог|дракон/i);
    }
  });
});

describe('district 11: the step meter (§4.10)', () => {
  const steps = (task: Task, over: Partial<Level> = {}) => taskText(makeLevel({ task, stepCounts: true, ...over }));

  it('a plain road: how to lay a card and why fewer cards', () => {
    expect(steps({ type: 'reach' })).toBe('Нажми стрелку, потом число шагов. Чем меньше карточек, тем лучше.');
  });

  it('with a task: the task, then how to lay a card', () => {
    expect(steps({ type: 'countApples', count: 3 })).toBe('Собери ровно 3 яблочка и иди в замок. Стрелка, потом число шагов.');
    expect(steps({ type: 'digitOrder', row: [1, 2] })).toBe(
      'Собери цифры по порядку: 1, 2 — и в замок. Стрелка, потом число шагов.',
    );
    expect(steps({ type: 'reach' }, { locked: true })).toBe(
      'Сначала возьми ключик. Построй дорожку до замка. Стрелка, потом число шагов.',
    );
  });

  it('fail texts: too many steps — hit a wall or walked past the castle; no hero named', () => {
    expect(failText({ kind: 'overstep' })).toBe('Шагов больше, чем клеток, — дальше пути нет. Посчитайте клетки ещё раз.');
    expect(failText({ kind: 'pastCastle' })).toBe('Прошли мимо замка: шагов слишком много. Посчитайте клетки до замка.');
    for (const k of ['overstep', 'pastCastle'] as const) expect(failText({ kind: k })).not.toMatch(/пони|единорог|дракон/i);
  });

  it('names no hero and every district 11 line fits (≤ 80 characters) and tells about the number', () => {
    for (const l of LEVELS.filter((x) => x.district === 11)) {
      expect(taskText(l).length, `${l.id}: ${taskText(l)}`).toBeLessThanOrEqual(80);
      expect(taskText(l)).toMatch(/число шагов/);
      expect(taskText(l)).not.toMatch(/пони|единорог|дракон/i);
    }
  });
});

describe('district 12: the gift box (§4.11)', () => {
  const box = (b: Level['box'], task: Task = { type: 'reach' }, over: Partial<Level> = {}) => taskText(makeLevel({ task, box: b, ...over }));

  it('a fixed box: lay 🎁 on the strip', () => {
    expect(box({ size: 2, fixed: ['right', 'up'] })).toBe('Карточка 🎁 повторяет стрелки из коробки. Положи 🎁 на ленту, сколько нужно.');
  });

  it('a fixed main strip: fill the box', () => {
    expect(box({ size: 3, main: ['gift', 'gift'] })).toBe('Положи стрелки в коробку. Карточка 🎁 повторяет их.');
  });

  it('both: tap the box, arrows into it, 🎁 on the strip, fewer cards are better', () => {
    expect(box({ size: 3 })).toBe('Нажми на коробку, положи в неё стрелки, на ленту — 🎁. Меньше карточек — лучше.');
    expect(box({ size: 3 }, { type: 'countApples', count: 3 })).toBe('Собери ровно 3 яблочка и иди в замок. Стрелки — в коробку, на ленту — 🎁.');
  });

  it('fail texts: the program ran into a wall or past the castle', () => {
    expect(failText({ kind: 'giftBlocked' })).toBe('Дальше пути нет. Проверьте стрелки в коробке и на ленте.');
    expect(failText({ kind: 'giftPast' })).toBe('Прошли мимо замка. Проверьте, сколько 🎁 на ленте и что в коробке.');
  });

  it('names no hero and every district 12 line fits (≤ 80 characters) and tells about 🎁', () => {
    for (const l of LEVELS.filter((x) => x.district === 12)) {
      expect(taskText(l).length, `${l.id}: ${taskText(l)}`).toBeLessThanOrEqual(80);
      expect(taskText(l)).toMatch(/🎁/);
      expect(taskText(l)).not.toMatch(/пони|единорог|дракон/i);
    }
    for (const k of ['giftBlocked', 'giftPast'] as const) {
      expect(failText({ kind: k }).length).toBeLessThanOrEqual(80);
      expect(failText({ kind: k })).not.toMatch(/пони|единорог|дракон/i);
    }
  });
});

describe('district 13: the if-meadow (§4.12)', () => {
  const by = (id: string) => LEVELS.find((l) => l.id === id)!;
  const d13 = LEVELS.filter((l) => l.district === 13);
  const fails = (['bridgeUp', 'stoneStuck', 'pitEmpty', 'ruleBump', 'ruleLoop', 'noStart'] as const).map((kind) => failText({ kind }));

  it('one line per mechanic: flower, stone, rules', () => {
    expect(taskText(by('d13-1'))).toMatch(/цвет/);
    expect(taskText(by('d13-3'))).toMatch(/камень/);
    expect(taskText(by('d13-5'))).toMatch(/Первая карточка/);
    expect(new Set(d13.map(taskText)).size).toBe(3);
  });

  it('every line and fail text is short (< 80 characters) and names no hero', () => {
    for (const t of [...d13.map(taskText), ...fails]) {
      expect(t.length, t).toBeLessThan(80);
      expect(t).not.toMatch(/пони|единорог|дракон/i);
    }
  });
});
