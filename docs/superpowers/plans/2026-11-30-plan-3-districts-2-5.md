# «Радужная тропинка». План 3: районы 2–5, ключ, починка дорожки, узор, повтор

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Играбельные районы 2–5 (ещё 28 уровней, всего 35): буквы Ы Э М / С Х Ш / Л Н Р / К Т И со своими картинками, задания «яблочки» (до 5), «первый звук», «собери слово», новые механики 🔑 ключ и ворота, «почини дорожку», «продолжи узор» и блок 🔁 повтора. Значок задания заполняется прямо во время прогона, голос считает «одно, два, три». Карта показывает пять районов.

**Architecture:** Новые правила — в `src/core` без React и под тестами: `need.ts` (оценки для решателя, вынесены из `solver.ts`), `program.ts` (блоки программы и раскрытие 🔁), `fix.ts` (починка дорожки), `editor.ts` (редьюсер всех нажатий на экране уровня). Решатель по-прежнему ищет путь в стрелках; повтор — это только запись программы, поэтому `run`, `solve` и `hint` работают с раскрытой дорожкой. Контент (картинки, фразы, 4 района) проверяется расширенным тестом контента. UI получает живой значок задания, ленту с рамкой повтора и выбором стрелки, пульт с ×N и карту по районам.

**Tech Stack:** React 19, Vite 6, TypeScript 5.7, Vitest 3. Без новых зависимостей.

Спецификация: `docs/superpowers/specs/2026-11-18-pony-abc-design.md` (§3.4, §3.6, §4, §4.2–4.4, §5). Образец формата — план 1.

**Дорожная карта планов** (каждый заканчивается работающей игрой):
1. ~~Ядро, район 1, карта, уровень, озвучка, сохранение~~ — сделан, в `main`.
2. Пони-питомец — выбор яйца, 5 этапов роста, энергия, корзинка, домик.
3. **Этот план** — районы 2–5, картинки азбуки, ключ и ворота, «почини дорожку», «продолжи узор», 🔁, живой значок задания.
4. Слоги — район 6 «Слоговая поляна» (§4.5).
5. Голос и родитель — голосовой шаг, родительское меню, таймер сессии.

Планы 2 и 3 независимы: план 3 не трогает сохранение (`SaveData` остаётся версии 1).

Все команды выполняются из корня проекта `~/Downloads/pony-abc` (`cd /Users/agomelevskiy/Downloads/pony-abc && …`). Начальное состояние: план 1 в `main`, `npm test` — 107 тестов зелёные. Работа — в ветке от `main`.

---

## Решения этого плана

**Программа и 🔁 (§3.4).** Программа — `Block[]`, где блок — стрелка `{ kind: 'dir' }` или рамка `{ kind: 'repeat', pattern, times }`. Ребёнок нажимает 🔁 — открывается пустая рамка; следующие 1–3 стрелки идут в узор и сразу рисуются на поле как первый проход; ×2/×3/×4 закрывает рамку и достраивает остальные проходы, если они все допустимы (иначе «бум», рамка остаётся открытой). После рамки можно добавлять обычные стрелки и даже новые рамки. ⟲ в открытой рамке убирает стрелку узора; закрытую рамку убирает целиком. Пока рамка открыта, у неё `times = 1`, и ▶ просто проходит один раз.

**Решатель и повтор.** Решатель о повторе не знает: кратчайшее решение — в стрелках, звёзды считаются по длине **раскрытой** дорожки. На уровне с `allowRepeat` 3 звезды — только если использована рамка с ×2+ и дорожка не длиннее кратчайшей; иначе обычное правило, но не больше 2. Подсказка 💡 работает по раскрытой дорожке (следующая клетка или «убери»); на лесенке, пока повтор не использован, 💡 ещё и мигает кнопкой 🔁. Лесенки окружены деревьями, а тест контента проверяет, что кратчайшее решение решателя `compress()` записывает с повтором минимум на 3 нажатия короче — значит, 3 звезды с 🔁 достижимы.

**Ключ и ворота (§4.2).** `checkLevel(level, items)` сначала проверяет ворота, потом задание. `prefixViable` ключа не касается. `need()` для закрытого уровня без ключа делает ключ «полезным» и берёт максимум из оценки задания и пути «через ключ к замку» — максимум нижних оценок остаётся нижней оценкой. Над замком — решётка с замочком, она исчезает, как только пони берёт ключ; в значке задания 🔒 → 🔓.

**«Почини дорожку» (§4.3).** Заготовка `preset` может упираться в дерево или край: `validLength()` — сколько стрелок пони реально пройдёт; дальше стрелки в ленте бледные. Выбирать можно стрелки до сломанной включительно. Замена — `replaceAt()`: хвост остаётся, если он допустим, иначе обрезается с «бум». Неверная стрелка — `wrongArrow()`: первая, после которой решатель уже не находит правильного продолжения (или в которую нельзя шагнуть); её подсвечивает 💡. 🗑 возвращает заготовку и обнуляет счёт правок. Звёзды: 3 — ровно одна правка, иначе 2. Тест контента: заготовка не решена, все починки одной заменой касаются одной и той же стрелки, и `wrongArrow` указывает на неё.

**Узор (§4.4).** `{ type: 'pattern', colors }` хранит весь узор; над замком последний цвет показан «?». Условие — собранные цветочки ровно равны узору. Решатель считает узор как слово: общая «цепочка» `sequenceBound` в `need.ts`.

**Карта.** Страница на район: та же тропинка на 7 кружков (помещается в 1280×800), значок района, свой цвет неба, ◀ ▶ по бокам, точки-страницы. Открывается район текущего уровня.

**Живой значок (§4).** `TaskBadge` получает подобранные за прогон предметы: корзинки 🧺 становятся 🍎, клеточки слова и узора заполняются, чужая буква/цвет краснеет. На каждом яблочке голос говорит «Одно!», «Два!»… (числа словами в среднем роде, `numbers.ts`).

**Спорные места спеки, решённые здесь:**
- «Ы не участвует в `firstSound`» — Ы не бывает ни целью, ни картинкой-полянкой в уровнях (проверяет тест). В `deliverLetter` Ы участвует.
- §3.6 «не длиннее кратчайшего» для повтора — по раскрытой длине, кратчайшее — от решателя без повтора.
- §4.3 «починка за одну замену» — считаются все правки (замены, дописанные стрелки, ⟲); 🗑 сбрасывает счёт.
- §4.2 ключ «сочетается с любым заданием» — проверка ворот идёт первой, поэтому при двух ошибках сначала звучит «Ворота закрыты».
- Голос во время прогона считает только яблочки; буквы и цветочки — звуком «поп» и заполнением значка.

**Не входит:** питомец (план 2), слоги (план 4), голосовой шаг и родительское меню (план 5), салют и «рюкзачок» (§3.3, остаётся в бэклоге).

---

## Структура файлов этого плана

```
src/
  core/
    types.ts        + Color, предметы flower/key, задание pattern, Level.locked/allowRepeat/preset
    tasks.ts        + узор, colorsOf, hasKey, checkLevel (ворота), причины wrongPattern/locked
    need.ts         НОВЫЙ: оценки «что ещё нужно» для решателя (из solver.ts) + узор + ключ
    solver.ts       − need(); проверка через checkLevel
    program.ts      НОВЫЙ: Block, expand, locate, usesRepeat, presses, compress
    stars.ts        + правило повтора, fixStars
    fix.ts          НОВЫЙ: validLength, replaceAt, isSolved, wrongArrow, singleFixes
    editor.ts       НОВЫЙ: редьюсер нажатий (стрелки, 🔁, ×N, выбор/замена, ⟲, 🗑)
  content/
    numbers.ts      НОВЫЙ: числа словами в роде, формы «яблочко/яблочка/яблочек»
    phrases.ts      + «Ммм», числа словами, узор, ворота, ключик, «почини дорожку»
    levels/district2.ts … district5.ts   НОВЫЕ: по 7 уровней
    levels/index.ts, levels/levels.test.ts   35 уровней и все правила контента
  theme/pony/
    pictures.tsx    + 12 картинок азбуки, полный Record
    Things.tsx      НОВЫЙ: Flower, Key, Gate
    Glade.tsx       без проверок «картинки нет»
  ui/
    Board.tsx       ItemSprite, ворота на замке
    TaskBadge.tsx   живое заполнение, замочек
    ProgramStrip.tsx рамка 🔁, выбор стрелки, бледный хвост, подсказка стрелки
    Controls.tsx    🔁 и ×2 ×3 ×4
    LevelScreen.tsx на редакторе программы
    MapScreen.tsx   страница на район
  styles.css
docs/backlog.md
```

Тесты рядом с кодом. Ядро (`src/core`) не импортирует React.


---

### Task 1: Числа словами и протяжный звук в фразах

**Files:**
- Create: `src/content/numbers.ts`, `src/content/numbers.test.ts`
- Modify: `src/content/phrases.ts`, `src/content/phrases.test.ts`

Бэклог: «одно яблочко», а не «1 яблочко»; в `firstSound` звучит «Ммм», а не название буквы. Счёт до пяти в среднем роде нужен и для голоса во время прогона (Task 14).

- [ ] **Step 1: Написать падающий тест `src/content/numbers.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { apples, numberWord, plural } from './numbers';

describe('numbers', () => {
  it('names 1..5 in the neuter gender for apples', () => {
    expect([1, 2, 3, 4, 5].map((n) => numberWord(n, 'n'))).toEqual(['одно', 'два', 'три', 'четыре', 'пять']);
  });

  it('agrees one and two with the gender', () => {
    expect(numberWord(1, 'm')).toBe('один');
    expect(numberWord(1, 'f')).toBe('одна');
    expect(numberWord(2, 'f')).toBe('две');
    expect(numberWord(2, 'm')).toBe('два');
  });

  it('falls back to digits above five and says zero', () => {
    expect(numberWord(0, 'n')).toBe('ноль');
    expect(numberWord(7, 'n')).toBe('7');
  });

  it('picks the noun form', () => {
    const forms = ['яблочко', 'яблочка', 'яблочек'] as const;
    expect(plural(1, forms)).toBe('яблочко');
    expect(plural(3, forms)).toBe('яблочка');
    expect(plural(5, forms)).toBe('яблочек');
    expect(plural(11, forms)).toBe('яблочек');
    expect(plural(21, forms)).toBe('яблочко');
  });

  it('says apples with words', () => {
    expect(apples(1)).toBe('одно яблочко');
    expect(apples(2)).toBe('два яблочка');
    expect(apples(4)).toBe('четыре яблочка');
    expect(apples(5)).toBe('пять яблочек');
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/content/numbers.test.ts`
Expected: FAIL — `Error: Cannot find module './numbers'`

- [ ] **Step 3: Реализовать `src/content/numbers.ts`**

```ts
/** Род существительного, к которому относится число: «одно яблочко», «один ключик», «одна буква». */
export type Gender = 'm' | 'f' | 'n';

const ONE: Record<Gender, string> = { m: 'один', f: 'одна', n: 'одно' };
const TWO: Record<Gender, string> = { m: 'два', f: 'две', n: 'два' };
const REST = ['три', 'четыре', 'пять'];

/** Число словом в нужном роде (0..5); остальные — цифрами. */
export function numberWord(n: number, gender: Gender): string {
  if (n === 0) return 'ноль';
  if (n === 1) return ONE[gender];
  if (n === 2) return TWO[gender];
  if (n >= 3 && n <= 5) return REST[n - 3];
  return String(n);
}

/** Форма существительного после числа: [одно, два–четыре, пять и больше]. */
export function plural(n: number, forms: readonly [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

export const APPLE_FORMS = ['яблочко', 'яблочка', 'яблочек'] as const;

/** «одно яблочко», «три яблочка», «пять яблочек». */
export function apples(n: number): string {
  return `${numberWord(n, 'n')} ${plural(n, APPLE_FORMS)}`;
}
```

- [ ] **Step 4: Запустить тест**

Run: `npm test -- src/content/numbers.test.ts`
Expected: PASS, 5 passed

- [ ] **Step 5: Заменить `src/content/phrases.test.ts` целиком (новые ожидания: числа словами, «Ммм»)**

```ts
import { describe, it, expect } from 'vitest';
import { taskPrompt, reasonPhrase, itemPhrase, countPhrase } from './phrases';

const at = { x: 0, y: 0 };

describe('phrases', () => {
  it('prompts every task type', () => {
    expect(taskPrompt({ type: 'reach' })).toBe('Построй дорожку до замка!');
    expect(taskPrompt({ type: 'deliverLetter', letter: 'А' })).toBe('Привези букву А!');
    expect(taskPrompt({ type: 'buildWord', word: 'МАМА' })).toBe('Собери слово мама!');
  });

  it('counts apples with words in the neuter gender', () => {
    expect(taskPrompt({ type: 'countApples', count: 1 })).toBe('Собери одно яблочко!');
    expect(taskPrompt({ type: 'countApples', count: 2 })).toBe('Собери два яблочка!');
    expect(taskPrompt({ type: 'countApples', count: 5 })).toBe('Собери пять яблочек!');
    expect(reasonPhrase({ kind: 'wrongCount', got: 2, want: 3 })).toBe('У нас два яблочка, а нужно три.');
    expect(reasonPhrase({ kind: 'wrongCount', got: 1, want: 4 })).toBe('У нас одно яблочко, а нужно четыре.');
    expect(reasonPhrase({ kind: 'wrongCount', got: 0, want: 2 })).toBe('У нас нет яблочек, а нужно два.');
    expect(countPhrase(1)).toBe('Одно!');
    expect(countPhrase(3)).toBe('Три!');
  });

  it('says the first sound stretched, not the letter name', () => {
    expect(taskPrompt({ type: 'firstSound', letter: 'М' })).toBe('Привези то, что начинается на звук Ммм!');
    expect(reasonPhrase({ kind: 'missingPicture', want: 'С' })).toBe('Найди то, что начинается на звук Ссс!');
    expect(reasonPhrase({ kind: 'wrongPicture', got: 'С', want: 'Ш' })).toBe(
      'Солнце начинается на звук Ссс. А нам нужен звук Шшш.',
    );
  });

  it('explains mistakes', () => {
    expect(reasonPhrase({ kind: 'wrongLetter', got: 'О', want: 'А' })).toBe(
      'Это буква О. А нам нужна буква А.',
    );
    expect(reasonPhrase({ kind: 'missingLetter', want: 'А' })).toBe(
      'Мы не взяли букву А. Проведи дорожку через неё!',
    );
  });

  it('names an item the azbuka way', () => {
    expect(itemPhrase({ kind: 'letter', at, letter: 'А' })).toBe('А — арбуз. Ааа');
    expect(itemPhrase({ kind: 'picture', at, letter: 'М' })).toBe('Мяч.');
    expect(itemPhrase({ kind: 'apple', at })).toBe('Яблочко!');
  });

  it('stretches the letter sound after the word', () => {
    const say = (letter: string) => itemPhrase({ kind: 'letter', at, letter });
    expect(say('У')).toBe('У — утка. Ууу');
    expect(say('О')).toBe('О — облако. Ооо');
    expect(say('М')).toBe('М — мяч. Ммм');
  });
});
```

- [ ] **Step 6: Убедиться, что тест фраз падает**

Run: `npm test -- src/content/phrases.test.ts`
Expected: FAIL — `AssertionError: expected 'Собери 1 яблочко!' to be 'Собери одно яблочко!' // Object.is equality`

- [ ] **Step 7: Заменить `src/content/phrases.ts` целиком**

`apples()` переехала в `numbers.ts`; `stretched` теперь экспортируется; `countPhrase` — счёт вслух во время прогона.

```ts
import type { Item, Task } from '../core/types';
import type { Reason } from '../core/tasks';
import { letterInfo } from './alphabet';
import { apples, numberWord } from './numbers';

export const DEAD_END_PHRASE = 'Дорожка закончилась. Давай достроим!';
export const WIN_PHRASE = 'Ура! Молодец!';
export const GO_PHRASE = 'Дорожка готова! Нажми зелёную кнопку!';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Протяжный звук буквы: «Ааа», «Ммм». */
export const stretched = (letter: string) => letter + letter.toLowerCase().repeat(2);

/** Счёт яблочек вслух во время прогона: «Одно!», «Два!». */
export const countPhrase = (n: number) => `${capitalize(numberWord(n, 'n'))}!`;

export function taskPrompt(task: Task): string {
  switch (task.type) {
    case 'reach':
      return 'Построй дорожку до замка!';
    case 'deliverLetter':
      return `Привези букву ${task.letter}!`;
    case 'firstSound':
      return `Привези то, что начинается на звук ${stretched(task.letter)}!`;
    case 'buildWord':
      return `Собери слово ${task.word.toLowerCase()}!`;
    case 'countApples':
      return `Собери ${apples(task.count)}!`;
  }
}

export function reasonPhrase(reason: Reason): string {
  switch (reason.kind) {
    case 'missingLetter':
      return `Мы не взяли букву ${reason.want}. Проведи дорожку через неё!`;
    case 'wrongLetter':
      return `Это буква ${reason.got}. А нам нужна буква ${reason.want}.`;
    case 'missingPicture':
      return `Найди то, что начинается на звук ${stretched(reason.want)}!`;
    case 'wrongPicture':
      return `${capitalize(letterInfo(reason.got).word)} начинается на звук ${stretched(reason.got)}. А нам нужен звук ${stretched(reason.want)}.`;
    case 'wrongWord':
      return `Получилось не то слово. Собери слово ${reason.want.toLowerCase()} по порядку!`;
    case 'wrongCount':
      return reason.got === 0
        ? `У нас нет яблочек, а нужно ${numberWord(reason.want, 'n')}.`
        : `У нас ${apples(reason.got)}, а нужно ${numberWord(reason.want, 'n')}.`;
  }
}

export function itemPhrase(item: Item): string {
  switch (item.kind) {
    case 'letter':
      return `${item.letter} — ${letterInfo(item.letter).word}. ${stretched(item.letter)}`;
    case 'picture':
      return `${capitalize(letterInfo(item.letter).word)}.`;
    case 'apple':
      return 'Яблочко!';
  }
}
```

- [ ] **Step 8: Запустить все тесты**

Run: `npm test`
Expected: PASS, 114 passed

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat(content): числа словами в нужном роде и протяжный звук в «первом звуке»"
```


---

### Task 2: Оценка задания для решателя — в отдельный модуль

**Files:**
- Create: `src/core/need.ts`, `src/core/need.test.ts`
- Modify: `src/core/solver.ts`

Чистый рефакторинг перед новыми механиками: `need()` уезжает из `solver.ts` (262 строки) в `need.ts` и получает уровень и собранные предметы явно, а общая «цепочка» для слова выделяется в `sequenceBound` — её же переиспользует узор в Task 3. Поведение решателя не меняется.

- [ ] **Step 1: Написать падающий тест `src/core/need.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { need } from './need';
import { makeLevel } from './fixtures';
import type { Item } from './types';

const at = (x: number, y: number) => ({ x, y });

describe('need', () => {
  it('treats a wrong letter as a wall and the right one as useful', () => {
    const level = makeLevel({ task: { type: 'deliverLetter', letter: 'А' } });
    const n = need(level, []);
    const a: Item = { kind: 'letter', at: at(1, 0), letter: 'А' };
    const o: Item = { kind: 'letter', at: at(1, 2), letter: 'О' };
    expect(n.wall(o)).toBe(true);
    expect(n.useful(a)).toBe(true);
    expect(n.wall(a)).toBe(false);
  });

  it('turns the right letter into a wall once it is taken', () => {
    const level = makeLevel({ task: { type: 'deliverLetter', letter: 'А' } });
    const a: Item = { kind: 'letter', at: at(1, 0), letter: 'А' };
    expect(need(level, [a]).wall({ ...a, at: at(2, 0) })).toBe(true);
  });

  it('bounds a word by the chain of its letters', () => {
    // Старт (0,1), замок (3,1). М на (1,0), А на (2,2): 2 + 3 + 2 = 7 шагов минимум.
    const level = makeLevel({ task: { type: 'buildWord', word: 'МА' } });
    const m: Item = { kind: 'letter', at: at(1, 0), letter: 'М' };
    const a: Item = { kind: 'letter', at: at(2, 2), letter: 'А' };
    expect(need(level, []).bound(at(0, 1), [m, a])).toBe(7);
  });

  it('is infinite when a needed letter is not reachable', () => {
    const level = makeLevel({ task: { type: 'buildWord', word: 'МА' } });
    const m: Item = { kind: 'letter', at: at(1, 0), letter: 'М' };
    expect(need(level, []).bound(at(0, 1), [m])).toBe(Infinity);
  });

  it('needs only the castle for reach', () => {
    expect(need(makeLevel(), []).bound(at(0, 1), [])).toBe(3);
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/core/need.test.ts`
Expected: FAIL — `Error: Cannot find module './need'`

- [ ] **Step 3: Создать `src/core/need.ts`**

```ts
import type { Cell, Item, Level } from './types';
import { manhattan } from './grid';

/** Что ещё нужно уровню при уже собранных предметах — для отсечений в решателе. */
export interface Need {
  /** Предмет на клетке сорвёт задание при любом продолжении — клетка по сути стена. */
  wall(item: Item): boolean;
  /** Предмет может пригодиться дальше. */
  useful(item: Item): boolean;
  /** Нижняя оценка шагов от from до замка через достижимые полезные предметы; Infinity — не выйдет. */
  bound(from: Cell, reachable: readonly Item[]): number;
}

/**
 * Оценка для заданий «собери по порядку» (слово, узор): цепочка по оставшимся элементам,
 * лучшая сумма manhattan. Предметы можно «переиспользовать» — это ослабление, оценка не завышает.
 */
function sequenceBound<T>(
  rest: readonly T[],
  matches: (it: Item, want: T) => boolean,
  castle: Cell,
): (from: Cell, reachable: readonly Item[]) => number {
  return (from, reachable) => {
    let layer: { at: Cell; cost: number }[] = [{ at: from, cost: 0 }];
    for (const want of rest) {
      const next: { at: Cell; cost: number }[] = [];
      for (const it of reachable) {
        if (!matches(it, want)) continue;
        let cost = Infinity;
        for (const p of layer) cost = Math.min(cost, p.cost + manhattan(p.at, it.at));
        next.push({ at: it.at, cost });
      }
      if (next.length === 0) return Infinity;
      layer = next;
    }
    for (const want of new Set(rest)) {
      const wantN = rest.filter((x) => x === want).length;
      const haveN = reachable.filter((it) => matches(it, want)).length;
      if (haveN < wantN) return Infinity;
    }
    return Math.min(...layer.map((p) => p.cost + manhattan(p.at, castle)));
  };
}

export function need(level: Level, got: readonly Item[]): Need {
  const t = level.task;
  const castle = level.castle;
  const direct = (from: Cell) => manhattan(from, castle);
  const via = (from: Cell, it: Item) => manhattan(from, it.at) + manhattan(it.at, castle);
  switch (t.type) {
    case 'reach':
      return { wall: () => false, useful: () => false, bound: direct };
    case 'deliverLetter':
    case 'firstSound':
    case 'countApples': {
      const kind = t.type === 'deliverLetter' ? 'letter' : t.type === 'firstSound' ? 'picture' : 'apple';
      const have = got.filter((i) => i.kind === kind).length;
      const want = t.type === 'countApples' ? t.count - have : have > 0 ? 0 : 1;
      // Чужая буква/картинка или лишнее яблоко сорвут задание при любом продолжении.
      const letter = t.type === 'countApples' ? null : t.letter;
      const fits = (it: Item) =>
        it.kind === kind && (it.kind === 'apple' || ((it.kind === 'letter' || it.kind === 'picture') && it.letter === letter));
      return {
        wall: (it) => it.kind === kind && (!fits(it) || want <= 0),
        useful: (it) => want > 0 && fits(it),
        bound: (from, reachable) => {
          if (want === 0) return direct(from);
          if (reachable.length < want) return Infinity;
          return Math.min(...reachable.map((it) => via(from, it)));
        },
      };
    }
    case 'buildWord': {
      const rest = [...t.word.slice(got.filter((i) => i.kind === 'letter').length)];
      const isLetter = (it: Item): it is Extract<Item, { kind: 'letter' }> => it.kind === 'letter';
      return {
        wall: (it) => isLetter(it) && !rest.includes(it.letter),
        useful: (it) => isLetter(it) && rest.includes(it.letter),
        bound: sequenceBound(rest, (it, ch) => isLetter(it) && it.letter === ch, castle),
      };
    }
  }
}
```

- [ ] **Step 4: Импортировать `need` в `src/core/solver.ts`**

Заменить:

```ts
import { checkTask, prefixViable } from './tasks';
```

на:

```ts
import { checkTask, prefixViable } from './tasks';
import { need } from './need';
```

- [ ] **Step 5: Удалить из `src/core/solver.ts` старые `Need` и `need(s)`**

Удалить целиком:

```ts
/** Что ещё нужно для задания при уже собранном s.collected. */
interface Need {
  /** Предмет на клетке сорвёт задание при любом продолжении — клетка по сути стена. */
  wall(item: Item): boolean;
  /** Предмет может пригодиться дальше. */
  useful(item: Item): boolean;
  /** Нижняя оценка шагов от from до замка через достижимые полезные предметы; Infinity — не выйдет. */
  bound(from: Cell, reachable: readonly Item[]): number;
}

function need(s: Search): Need {
  const t = s.task;
  const castle = s.level.castle;
  const direct = (from: Cell) => manhattan(from, castle);
  const via = (from: Cell, it: Item) => manhattan(from, it.at) + manhattan(it.at, castle);
  switch (t.type) {
    case 'reach':
      return { wall: () => false, useful: () => false, bound: direct };
    case 'deliverLetter':
    case 'firstSound':
    case 'countApples': {
      const kind = t.type === 'deliverLetter' ? 'letter' : t.type === 'firstSound' ? 'picture' : 'apple';
      const have = s.collected.filter((i) => i.kind === kind).length;
      const want = t.type === 'countApples' ? t.count - have : have > 0 ? 0 : 1;
      // Чужая буква/картинка или лишнее яблоко сорвут задание при любом продолжении.
      const letter = t.type === 'countApples' ? null : t.letter;
      const fits = (it: Item) => it.kind === kind && (it.kind === 'apple' || it.letter === letter);
      return {
        wall: (it) => it.kind === kind && (!fits(it) || want <= 0),
        useful: (it) => want > 0 && fits(it),
        bound: (from, reachable) => {
          if (want === 0) return direct(from);
          if (reachable.length < want) return Infinity;
          return Math.min(...reachable.map((it) => via(from, it)));
        },
      };
    }
    case 'buildWord': {
      const got = s.collected.filter((i) => i.kind === 'letter').length;
      const rest = t.word.slice(got);
      const isLetter = (it: Item): it is Extract<Item, { kind: 'letter' }> => it.kind === 'letter';
      return {
        wall: (it) => isLetter(it) && !rest.includes(it.letter),
        useful: (it) => isLetter(it) && rest.includes(it.letter),
        bound: (from, reachable) => {
          // Цепочка по оставшимся буквам слова: лучшая сумма manhattan, предметы можно «переиспользовать» —
          // это ослабление, поэтому оценка не завышает.
          let layer: { at: Cell; cost: number }[] = [{ at: from, cost: 0 }];
          for (const ch of rest) {
            const next: { at: Cell; cost: number }[] = [];
            for (const it of reachable) {
              if (!isLetter(it) || it.letter !== ch) continue;
              let cost = Infinity;
              for (const p of layer) cost = Math.min(cost, p.cost + manhattan(p.at, it.at));
              next.push({ at: it.at, cost });
            }
            if (next.length === 0) return Infinity;
            layer = next;
          }
          for (const ch of new Set(rest)) {
            const wantN = [...rest].filter((c) => c === ch).length;
            const haveN = reachable.filter((it) => isLetter(it) && it.letter === ch).length;
            if (haveN < wantN) return Infinity;
          }
          return Math.min(...layer.map((p) => p.cost + direct(p.at)));
        },
      };
    }
  }
}
```

- [ ] **Step 6: Вызвать новый `need` в `lowerBound`**

Заменить:

```ts
  const want = need(s);
```

на:

```ts
  const want = need(s.level, s.collected);
```

- [ ] **Step 7: Запустить все тесты (решатель, перф, уровни — без изменений)**

Run: `npm test`
Expected: PASS, 119 passed

- [ ] **Step 8: Проверить типы**

Run: `npx tsc --noEmit`
Expected: без ошибок

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "refactor(core): оценка задания для решателя — в need.ts"
```


---

### Task 3: Цветочки и задание «продолжи узор»

**Files:**
- Modify: `src/core/types.ts`, `src/core/tasks.ts`, `src/core/need.ts`, `src/content/phrases.ts`
- Create: `src/theme/pony/Things.tsx`
- Modify: `src/ui/Board.tsx`, `src/ui/TaskBadge.tsx`
- Test: `src/core/tasks.test.ts`, `src/core/solver.test.ts`, `src/content/phrases.test.ts`, `src/content/levels/levels.test.ts`

Спека §4.4. Предмет `flower` с цветом, задание `pattern` с полным узором (последний цвет над замком — «?»). Условие: собранные цветочки ровно совпадают с узором. Решатель понимает узор так же, как слово: цепочка по оставшимся цветам.

- [ ] **Step 1: Заменить `src/core/types.ts` целиком**

```ts
export type Dir = 'up' | 'down' | 'left' | 'right';

export interface Cell {
  x: number;
  y: number;
}

/** Цвет цветочка для заданий «продолжи узор» (§4.4). */
export type Color = 'red' | 'blue' | 'yellow';

export type Item =
  | { kind: 'letter'; at: Cell; letter: string }
  | { kind: 'picture'; at: Cell; letter: string }
  | { kind: 'apple'; at: Cell }
  | { kind: 'flower'; at: Cell; color: Color };

export type Task =
  | { type: 'reach' }
  | { type: 'deliverLetter'; letter: string }
  | { type: 'firstSound'; letter: string }
  | { type: 'buildWord'; word: string }
  | { type: 'countApples'; count: number }
  /** colors — весь узор; последний цвет над замком показан «?», его надо догадаться взять. */
  | { type: 'pattern'; colors: Color[] };

export interface Level {
  id: string;
  district: number;
  cols: number;
  rows: number;
  start: Cell;
  castle: Cell;
  obstacles: Cell[];
  items: Item[];
  task: Task;
}
```

- [ ] **Step 2: Импорт типов в `src/core/tasks.test.ts`**

Заменить:

```ts
import type { Item } from './types';
```

на:

```ts
import type { Color, Item, Task } from './types';
```

- [ ] **Step 3: Падающие тесты узора в `src/core/tasks.test.ts`**

Дописать в конец файла:

```ts

describe('pattern', () => {
  const flower = (color: Color): Item => ({ kind: 'flower', at, color });
  const task: Task = { type: 'pattern', colors: ['red', 'blue', 'red', 'blue'] };
  it('ok when flowers follow the whole pattern', () => {
    expect(checkTask(task, [flower('red'), flower('blue'), flower('red'), flower('blue')])).toEqual({ ok: true });
  });
  it('fails on the missing last flower, wrong order or an extra flower', () => {
    const want = { ok: false, reason: { kind: 'wrongPattern', want: ['red', 'blue', 'red', 'blue'] } };
    expect(checkTask(task, [flower('red'), flower('blue'), flower('red')])).toEqual(want);
    expect(checkTask(task, [flower('red'), flower('blue'), flower('red'), flower('red')])).toEqual(want);
    expect(
      checkTask(task, [flower('red'), flower('blue'), flower('red'), flower('blue'), flower('red')]),
    ).toEqual(want);
  });
  it('is viable while flowers are a prefix of the pattern', () => {
    expect(prefixViable(task, [flower('red'), letter('А')])).toBe(true);
    expect(prefixViable(task, [flower('blue')])).toBe(false);
  });
});
```

- [ ] **Step 4: Убедиться, что тесты узора падают**

Run: `npm test -- src/core/tasks.test.ts`
Expected: FAIL — `AssertionError: expected undefined to deeply equal { ok: true }`

- [ ] **Step 5: Заменить `src/core/tasks.ts` целиком**

```ts
import type { Color, Item, Task } from './types';

export type Reason =
  | { kind: 'missingLetter'; want: string }
  | { kind: 'wrongLetter'; got: string; want: string }
  | { kind: 'missingPicture'; want: string }
  | { kind: 'wrongPicture'; got: string; want: string }
  | { kind: 'wrongWord'; got: string; want: string }
  | { kind: 'wrongCount'; got: number; want: number }
  | { kind: 'wrongPattern'; want: Color[] };

export type Verdict = { ok: true } | { ok: false; reason: Reason };

const OK: Verdict = { ok: true };
const fail = (reason: Reason): Verdict => ({ ok: false, reason });

function lettersOf(items: readonly Item[], kind: 'letter' | 'picture'): string[] {
  return items.flatMap((i) => (i.kind === kind ? [i.letter] : []));
}

export function colorsOf(items: readonly Item[]): Color[] {
  return items.flatMap((i) => (i.kind === 'flower' ? [i.color] : []));
}

export function checkTask(task: Task, items: readonly Item[]): Verdict {
  switch (task.type) {
    case 'reach':
      return OK;
    case 'deliverLetter': {
      const got = lettersOf(items, 'letter');
      if (got.length === 0) return fail({ kind: 'missingLetter', want: task.letter });
      const wrong = got.find((l) => l !== task.letter);
      return wrong !== undefined ? fail({ kind: 'wrongLetter', got: wrong, want: task.letter }) : OK;
    }
    case 'firstSound': {
      const got = lettersOf(items, 'picture');
      if (got.length === 0) return fail({ kind: 'missingPicture', want: task.letter });
      const wrong = got.find((l) => l !== task.letter);
      return wrong !== undefined ? fail({ kind: 'wrongPicture', got: wrong, want: task.letter }) : OK;
    }
    case 'buildWord': {
      const got = lettersOf(items, 'letter').join('');
      return got === task.word ? OK : fail({ kind: 'wrongWord', got, want: task.word });
    }
    case 'countApples': {
      const got = items.filter((i) => i.kind === 'apple').length;
      return got === task.count ? OK : fail({ kind: 'wrongCount', got, want: task.count });
    }
    case 'pattern': {
      const got = colorsOf(items);
      const same = got.length === task.colors.length && got.every((c, i) => c === task.colors[i]);
      return same ? OK : fail({ kind: 'wrongPattern', want: task.colors });
    }
  }
}

/** Может ли дорожка, собравшая items, ещё выполнить задание (если дальше собрать нужное). */
export function prefixViable(task: Task, items: readonly Item[]): boolean {
  switch (task.type) {
    case 'reach':
      return true;
    case 'deliverLetter':
      return lettersOf(items, 'letter').every((l) => l === task.letter);
    case 'firstSound':
      return lettersOf(items, 'picture').every((l) => l === task.letter);
    case 'buildWord':
      return task.word.startsWith(lettersOf(items, 'letter').join(''));
    case 'countApples':
      return items.filter((i) => i.kind === 'apple').length <= task.count;
    case 'pattern': {
      const got = colorsOf(items);
      return got.length <= task.colors.length && got.every((c, i) => c === task.colors[i]);
    }
  }
}
```

- [ ] **Step 6: Запустить тесты заданий**

Run: `npm test -- src/core/tasks.test.ts`
Expected: PASS, 22 passed

- [ ] **Step 7: Тест решателя на узор в `src/core/solver.test.ts`**

Дописать в конец файла:

```ts

describe('solve a pattern', () => {
  const level = makeLevel({
    cols: 5,
    start: { x: 0, y: 1 },
    castle: { x: 4, y: 1 },
    items: [
      { kind: 'flower', at: { x: 1, y: 1 }, color: 'red' },
      { kind: 'flower', at: { x: 2, y: 1 }, color: 'red' },
      { kind: 'flower', at: { x: 2, y: 0 }, color: 'blue' },
      { kind: 'flower', at: { x: 3, y: 0 }, color: 'red' },
    ],
    task: { type: 'pattern', colors: ['red', 'blue', 'red'] },
  });
  it('collects flowers in the pattern order', () => {
    const sol = solve(level)!;
    expect(checkTask(level.task, collected(run(level, sol)))).toEqual({ ok: true });
    expect(pathCells(level, sol)).not.toContainEqual({ x: 2, y: 1 });
  });
});
```

- [ ] **Step 8: Импорт `colorsOf` в `src/core/need.ts`**

Заменить:

```ts
import { manhattan } from './grid';
```

на:

```ts
import { manhattan } from './grid';
import { colorsOf } from './tasks';
```

- [ ] **Step 9: Случай `pattern` в `taskNeed`/`need` — после `buildWord`**

Заменить:

```ts
        bound: sequenceBound(rest, (it, ch) => isLetter(it) && it.letter === ch, castle),
      };
    }
```

на:

```ts
        bound: sequenceBound(rest, (it, ch) => isLetter(it) && it.letter === ch, castle),
      };
    }
    case 'pattern': {
      const rest = t.colors.slice(colorsOf(got).length);
      const isFlower = (it: Item): it is Extract<Item, { kind: 'flower' }> => it.kind === 'flower';
      return {
        wall: (it) => isFlower(it) && !rest.includes(it.color),
        useful: (it) => isFlower(it) && rest.includes(it.color),
        bound: sequenceBound(rest, (it, c) => isFlower(it) && it.color === c, castle),
      };
    }
```

- [ ] **Step 10: Запустить тесты решателя**

Run: `npm test -- src/core/solver.test.ts`
Expected: PASS, 13 passed

- [ ] **Step 11: Падающие тесты фраз узора в `src/content/phrases.test.ts`**

Дописать в конец файла:

```ts

describe('phrases: pattern', () => {
  it('asks to continue a pattern and explains a broken one', () => {
    expect(taskPrompt({ type: 'pattern', colors: ['red', 'blue', 'red', 'blue'] })).toBe(
      'Продолжи узор: красный, синий, красный… Что дальше?',
    );
    expect(reasonPhrase({ kind: 'wrongPattern', want: ['red', 'yellow'] })).toBe(
      'Узор не получился. Собери цветочки по порядку: красный, жёлтый.',
    );
    expect(itemPhrase({ kind: 'flower', at, color: 'yellow' })).toBe('Жёлтый цветочек!');
  });
});
```

- [ ] **Step 12: Заменить `src/content/phrases.ts` целиком (цвета, узор, цветочек)**

```ts
import type { Color, Item, Task } from '../core/types';
import type { Reason } from '../core/tasks';
import { letterInfo } from './alphabet';
import { apples, numberWord } from './numbers';

export const DEAD_END_PHRASE = 'Дорожка закончилась. Давай достроим!';
export const WIN_PHRASE = 'Ура! Молодец!';
export const GO_PHRASE = 'Дорожка готова! Нажми зелёную кнопку!';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Протяжный звук буквы: «Ааа», «Ммм». */
export const stretched = (letter: string) => letter + letter.toLowerCase().repeat(2);

const COLOR_NAME: Record<Color, string> = { red: 'красный', blue: 'синий', yellow: 'жёлтый' };

export const colorName = (c: Color) => COLOR_NAME[c];

/** Счёт яблочек вслух во время прогона: «Одно!», «Два!». */
export const countPhrase = (n: number) => `${capitalize(numberWord(n, 'n'))}!`;

export function taskPrompt(task: Task): string {
  switch (task.type) {
    case 'reach':
      return 'Построй дорожку до замка!';
    case 'deliverLetter':
      return `Привези букву ${task.letter}!`;
    case 'firstSound':
      return `Привези то, что начинается на звук ${stretched(task.letter)}!`;
    case 'buildWord':
      return `Собери слово ${task.word.toLowerCase()}!`;
    case 'countApples':
      return `Собери ${apples(task.count)}!`;
    case 'pattern':
      return `Продолжи узор: ${task.colors.slice(0, -1).map(colorName).join(', ')}… Что дальше?`;
  }
}

export function reasonPhrase(reason: Reason): string {
  switch (reason.kind) {
    case 'missingLetter':
      return `Мы не взяли букву ${reason.want}. Проведи дорожку через неё!`;
    case 'wrongLetter':
      return `Это буква ${reason.got}. А нам нужна буква ${reason.want}.`;
    case 'missingPicture':
      return `Найди то, что начинается на звук ${stretched(reason.want)}!`;
    case 'wrongPicture':
      return `${capitalize(letterInfo(reason.got).word)} начинается на звук ${stretched(reason.got)}. А нам нужен звук ${stretched(reason.want)}.`;
    case 'wrongWord':
      return `Получилось не то слово. Собери слово ${reason.want.toLowerCase()} по порядку!`;
    case 'wrongCount':
      return reason.got === 0
        ? `У нас нет яблочек, а нужно ${numberWord(reason.want, 'n')}.`
        : `У нас ${apples(reason.got)}, а нужно ${numberWord(reason.want, 'n')}.`;
    case 'wrongPattern':
      return `Узор не получился. Собери цветочки по порядку: ${reason.want.map(colorName).join(', ')}.`;
  }
}

export function itemPhrase(item: Item): string {
  switch (item.kind) {
    case 'letter':
      return `${item.letter} — ${letterInfo(item.letter).word}. ${stretched(item.letter)}`;
    case 'picture':
      return `${capitalize(letterInfo(item.letter).word)}.`;
    case 'apple':
      return 'Яблочко!';
    case 'flower':
      return `${capitalize(colorName(item.color))} цветочек!`;
  }
}
```

- [ ] **Step 13: Запустить тесты фраз**

Run: `npm test -- src/content/phrases.test.ts`
Expected: PASS, 7 passed

- [ ] **Step 14: Создать спрайт цветочка `src/theme/pony/Things.tsx`**

```tsx
import type { Color } from '../../core/types';

export const FLOWER_FILL: Record<Color, string> = { red: '#ef4444', blue: '#3b82f6', yellow: '#facc15' };

export function Flower({ size, color }: { size: number; color: Color }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <rect x={47} y={56} width={6} height={30} rx={3} fill="#16a34a" />
      <ellipse cx={36} cy={74} rx={10} ry={5} fill="#22c55e" transform="rotate(-30 36 74)" />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={50} cy={26} r={13} fill={FLOWER_FILL[color]} transform={`rotate(${a} 50 44)`} />
      ))}
      <circle cx={50} cy={44} r={10} fill="#fef3c7" />
    </g>
  );
}
```

- [ ] **Step 15: Импорт цветочка в `src/ui/Board.tsx`**

Заменить:

```tsx
import { Glade } from '../theme/pony/Glade';
```

на:

```tsx
import { Glade } from '../theme/pony/Glade';
import { Flower } from '../theme/pony/Things';
```

- [ ] **Step 16: Компонент `ItemSprite` в `src/ui/Board.tsx`**

Заменить:

```tsx
const place = (c: Cell) => `translate(${c.x * CELL} ${c.y * CELL})`;
```

на:

```tsx
const place = (c: Cell) => `translate(${c.x * CELL} ${c.y * CELL})`;

function ItemSprite({ item }: { item: Item }) {
  switch (item.kind) {
    case 'apple':
      return <Apple size={CELL} />;
    case 'flower':
      return <Flower size={CELL} color={item.color} />;
    case 'letter':
    case 'picture':
      return <Glade item={item} size={CELL} />;
  }
}
```

- [ ] **Step 17: Рисовать предметы через `ItemSprite`**

Заменить:

```tsx
            {it.kind === 'apple' ? <Apple size={CELL} /> : <Glade item={it} size={CELL} />}
```

на:

```tsx
            <ItemSprite item={it} />
```

- [ ] **Step 18: Иконка узора в `src/ui/TaskBadge.tsx` (живое заполнение — в Task 14)**

Заменить:

```tsx
    case 'countApples':
      return <span>{'🍎'.repeat(task.count)}</span>;
```

на:

```tsx
    case 'countApples':
      return <span>{'🍎'.repeat(task.count)}</span>;
    case 'pattern':
      return (
        <span>
          {task.colors.slice(0, -1).map((c, i) => (
            <span
              key={i}
              style={{ display: 'inline-block', width: 36, height: 36, marginRight: 6, borderRadius: '50%', background: FLOWER_FILL[c] }}
            />
          ))}
          ❓
        </span>
      );
```

- [ ] **Step 19: Импорт цветов в `src/ui/TaskBadge.tsx`**

Заменить:

```tsx
import type { Task } from '../core/types';
```

на:

```tsx
import type { Task } from '../core/types';
import { FLOWER_FILL } from '../theme/pony/Things';
```

- [ ] **Step 20: В `src/content/levels/levels.test.ts` буквы берутся только с полянок**

Заменить:

```ts
  const fromItems = level.items.flatMap((i) => (i.kind === 'apple' ? [] : [i.letter]));
```

на:

```ts
  const fromItems = level.items.flatMap((i) => (i.kind === 'letter' || i.kind === 'picture' ? [i.letter] : []));
```

- [ ] **Step 21: Запустить все тесты**

Run: `npm test`
Expected: PASS, 124 passed

- [ ] **Step 22: Проверить типы**

Run: `npx tsc --noEmit`
Expected: без ошибок

- [ ] **Step 23: Commit**

```bash
git add -A
git commit -m "feat(core): цветочки и задание «продолжи узор»"
```


---

### Task 4: Ключ и ворота

**Files:**
- Modify: `src/core/types.ts`, `src/core/tasks.ts`, `src/core/need.ts`, `src/core/solver.ts`, `src/content/phrases.ts`
- Modify: `src/theme/pony/Things.tsx`, `src/ui/Board.tsx`, `src/ui/LevelScreen.tsx`
- Test: `src/core/tasks.test.ts`, `src/core/need.test.ts`, `src/core/solver.test.ts`, `src/content/phrases.test.ts`

Спека §4.2. Признак `locked` уровня и предмет `key`. Проверка — `checkLevel(level, items)`: сначала ворота (`locked` → «Ворота закрыты. Найди ключик!»), потом задание. `prefixViable` ключ не трогает (ключ всегда полезен), а `need` добавляет обязательный заход за ключом: нижняя оценка — максимум из оценки задания и «через ключ до замка».

- [ ] **Step 1: Предмет `key` в `src/core/types.ts`**

Заменить:

```ts
  | { kind: 'flower'; at: Cell; color: Color };
```

на:

```ts
  | { kind: 'flower'; at: Cell; color: Color }
  | { kind: 'key'; at: Cell };
```

- [ ] **Step 2: Признак `locked` уровня**

Заменить:

```ts
  task: Task;
}
```

на:

```ts
  task: Task;
  /** Ворота замка закрыты: без ключика 🔑 задание не засчитывается (§4.2). */
  locked?: boolean;
}
```

- [ ] **Step 3: Импорт `checkLevel` в `src/core/tasks.test.ts`**

Заменить:

```ts
import { checkTask, prefixViable } from './tasks';
```

на:

```ts
import { checkLevel, checkTask, prefixViable } from './tasks';
```

- [ ] **Step 4: Падающие тесты ворот в `src/core/tasks.test.ts`**

Дописать в конец файла:

```ts

describe('checkLevel', () => {
  const key: Item = { kind: 'key', at };
  it('needs the key behind a locked gate', () => {
    expect(checkLevel({ task: { type: 'reach' }, locked: true }, [])).toEqual({
      ok: false,
      reason: { kind: 'locked' },
    });
    expect(checkLevel({ task: { type: 'reach' }, locked: true }, [key])).toEqual({ ok: true });
  });
  it('checks the task after the gate', () => {
    expect(checkLevel({ task: { type: 'deliverLetter', letter: 'А' }, locked: true }, [key])).toEqual({
      ok: false,
      reason: { kind: 'missingLetter', want: 'А' },
    });
  });
  it('ignores the key on an open level', () => {
    expect(checkLevel({ task: { type: 'reach' } }, [])).toEqual({ ok: true });
  });
});
```

- [ ] **Step 5: Убедиться, что тесты падают**

Run: `npm test -- src/core/tasks.test.ts`
Expected: FAIL — `TypeError: (0 , checkLevel) is not a function`

- [ ] **Step 6: Заменить `src/core/tasks.ts` целиком**

```ts
import type { Color, Item, Level, Task } from './types';

export type Reason =
  | { kind: 'missingLetter'; want: string }
  | { kind: 'wrongLetter'; got: string; want: string }
  | { kind: 'missingPicture'; want: string }
  | { kind: 'wrongPicture'; got: string; want: string }
  | { kind: 'wrongWord'; got: string; want: string }
  | { kind: 'wrongCount'; got: number; want: number }
  | { kind: 'wrongPattern'; want: Color[] }
  | { kind: 'locked' };

export type Verdict = { ok: true } | { ok: false; reason: Reason };

const OK: Verdict = { ok: true };
const fail = (reason: Reason): Verdict => ({ ok: false, reason });

function lettersOf(items: readonly Item[], kind: 'letter' | 'picture'): string[] {
  return items.flatMap((i) => (i.kind === kind ? [i.letter] : []));
}

export function colorsOf(items: readonly Item[]): Color[] {
  return items.flatMap((i) => (i.kind === 'flower' ? [i.color] : []));
}

export function hasKey(items: readonly Item[]): boolean {
  return items.some((i) => i.kind === 'key');
}

export function checkTask(task: Task, items: readonly Item[]): Verdict {
  switch (task.type) {
    case 'reach':
      return OK;
    case 'deliverLetter': {
      const got = lettersOf(items, 'letter');
      if (got.length === 0) return fail({ kind: 'missingLetter', want: task.letter });
      const wrong = got.find((l) => l !== task.letter);
      return wrong !== undefined ? fail({ kind: 'wrongLetter', got: wrong, want: task.letter }) : OK;
    }
    case 'firstSound': {
      const got = lettersOf(items, 'picture');
      if (got.length === 0) return fail({ kind: 'missingPicture', want: task.letter });
      const wrong = got.find((l) => l !== task.letter);
      return wrong !== undefined ? fail({ kind: 'wrongPicture', got: wrong, want: task.letter }) : OK;
    }
    case 'buildWord': {
      const got = lettersOf(items, 'letter').join('');
      return got === task.word ? OK : fail({ kind: 'wrongWord', got, want: task.word });
    }
    case 'countApples': {
      const got = items.filter((i) => i.kind === 'apple').length;
      return got === task.count ? OK : fail({ kind: 'wrongCount', got, want: task.count });
    }
    case 'pattern': {
      const got = colorsOf(items);
      const same = got.length === task.colors.length && got.every((c, i) => c === task.colors[i]);
      return same ? OK : fail({ kind: 'wrongPattern', want: task.colors });
    }
  }
}

/** Задание уровня целиком: сначала ворота (§4.2), потом само задание. */
export function checkLevel(level: Pick<Level, 'task' | 'locked'>, items: readonly Item[]): Verdict {
  if (level.locked && !hasKey(items)) return fail({ kind: 'locked' });
  return checkTask(level.task, items);
}

/** Может ли дорожка, собравшая items, ещё выполнить задание (если дальше собрать нужное). */
export function prefixViable(task: Task, items: readonly Item[]): boolean {
  switch (task.type) {
    case 'reach':
      return true;
    case 'deliverLetter':
      return lettersOf(items, 'letter').every((l) => l === task.letter);
    case 'firstSound':
      return lettersOf(items, 'picture').every((l) => l === task.letter);
    case 'buildWord':
      return task.word.startsWith(lettersOf(items, 'letter').join(''));
    case 'countApples':
      return items.filter((i) => i.kind === 'apple').length <= task.count;
    case 'pattern': {
      const got = colorsOf(items);
      return got.length <= task.colors.length && got.every((c, i) => c === task.colors[i]);
    }
  }
}
```

- [ ] **Step 7: Запустить тесты заданий**

Run: `npm test -- src/core/tasks.test.ts`
Expected: PASS, 25 passed

- [ ] **Step 8: Тест ключа в `src/core/need.test.ts`**

Дописать в конец файла:

```ts

describe('need with a locked gate', () => {
  const level = makeLevel({ locked: true });
  const keyItem: Item = { kind: 'key', at: at(0, 2) };

  it('makes the key useful and bounds the path through it', () => {
    const n = need(level, []);
    expect(n.useful(keyItem)).toBe(true);
    // (0,1) → ключ (0,2): 1 шаг, ключ → замок (3,1): 4 шага.
    expect(n.bound(at(0, 1), [keyItem])).toBe(5);
  });

  it('is infinite without a reachable key', () => {
    expect(need(level, []).bound(at(0, 1), [])).toBe(Infinity);
  });

  it('forgets the gate once the key is taken', () => {
    expect(need(level, [keyItem]).bound(at(0, 1), [])).toBe(3);
  });
});
```

- [ ] **Step 9: Тесты решателя и подсказки с ключом в `src/core/solver.test.ts`**

Дописать в конец файла:

```ts

describe('solve with a key', () => {
  const locked = makeLevel({ locked: true, items: [{ kind: 'key', at: { x: 0, y: 2 } }] });
  it('goes for the key first', () => {
    const sol = solve(locked)!;
    expect(sol).toHaveLength(5);
    expect(pathCells(locked, sol)).toContainEqual({ x: 0, y: 2 });
  });
  it('returns null without a reachable key', () => {
    expect(solve(makeLevel({ locked: true }))).toBeNull();
  });
  it('hints toward the key', () => {
    expect(hint(locked, [])).toEqual({ kind: 'step', dir: 'down' });
  });
});
```

- [ ] **Step 10: Убедиться, что тесты ключа падают**

Run: `npm test -- src/core/need.test.ts src/core/solver.test.ts`
Expected: FAIL — `AssertionError: expected false to be true // Object.is equality`

- [ ] **Step 11: Импорт `hasKey` в `src/core/need.ts`**

Заменить:

```ts
import { colorsOf } from './tasks';
```

на:

```ts
import { colorsOf, hasKey } from './tasks';
```

- [ ] **Step 12: Переименовать оценку задания в `taskNeed`**

Заменить:

```ts
export function need(level: Level, got: readonly Item[]): Need {
```

на:

```ts
function taskNeed(level: Level, got: readonly Item[]): Need {
```

- [ ] **Step 13: Новый `need` с воротами в конце `src/core/need.ts`**

Дописать в конец файла:

```ts

/**
 * Задание плюс ворота (§4.2): пока ключ не взят, путь обязан пройти через ключ.
 * Максимум двух нижних оценок — тоже нижняя оценка.
 */
export function need(level: Level, got: readonly Item[]): Need {
  const task = taskNeed(level, got);
  if (!level.locked || hasKey(got)) return task;
  const isKey = (it: Item) => it.kind === 'key';
  return {
    wall: task.wall,
    useful: (it) => isKey(it) || task.useful(it),
    bound: (from, reachable) => {
      const keys = reachable.filter(isKey);
      if (keys.length === 0) return Infinity;
      const viaKey = Math.min(...keys.map((k) => manhattan(from, k.at) + manhattan(k.at, level.castle)));
      return Math.max(viaKey, task.bound(from, reachable.filter((it) => !isKey(it))));
    },
  };
}
```

- [ ] **Step 14: Решатель проверяет уровень целиком: импорт в `src/core/solver.ts`**

Заменить:

```ts
import { checkTask, prefixViable } from './tasks';
```

на:

```ts
import { checkLevel, prefixViable } from './tasks';
```

- [ ] **Step 15: Проверка на замке в `dfs`**

Заменить:

```ts
      if (checkTask(s.task, s.collected).ok) return true;
```

на:

```ts
      if (checkLevel(s.level, s.collected).ok) return true;
```

- [ ] **Step 16: Проверка готовой дорожки в `solveWithin`**

Заменить:

```ts
    return checkTask(level.task, got).ok ? [...prefix] : null;
```

на:

```ts
    return checkLevel(level, got).ok ? [...prefix] : null;
```

- [ ] **Step 17: Запустить тесты ядра**

Run: `npm test -- src/core`
Expected: PASS, 76 passed

- [ ] **Step 18: Импорт `levelPrompt` в `src/content/phrases.test.ts`**

Заменить:

```ts
import { taskPrompt, reasonPhrase, itemPhrase, countPhrase } from './phrases';
```

на:

```ts
import { taskPrompt, levelPrompt, reasonPhrase, itemPhrase, countPhrase } from './phrases';
```

- [ ] **Step 19: Падающие тесты фраз ключа в `src/content/phrases.test.ts`**

Дописать в конец файла:

```ts

describe('phrases: key and gate', () => {
  it('talks about the key and the gate', () => {
    expect(reasonPhrase({ kind: 'locked' })).toBe('Ворота закрыты. Найди ключик!');
    expect(itemPhrase({ kind: 'key', at })).toBe('Ключик! Он открывает ворота.');
    expect(levelPrompt({ type: 'reach' }, true)).toBe('Построй дорожку до замка! И не забудь ключик!');
    expect(levelPrompt({ type: 'reach' }, false)).toBe('Построй дорожку до замка!');
  });
});
```

- [ ] **Step 20: Заменить `src/content/phrases.ts` целиком (ворота, ключик, `levelPrompt`)**

```ts
import type { Color, Item, Task } from '../core/types';
import type { Reason } from '../core/tasks';
import { letterInfo } from './alphabet';
import { apples, numberWord } from './numbers';

export const DEAD_END_PHRASE = 'Дорожка закончилась. Давай достроим!';
export const WIN_PHRASE = 'Ура! Молодец!';
export const GO_PHRASE = 'Дорожка готова! Нажми зелёную кнопку!';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Протяжный звук буквы: «Ааа», «Ммм». */
export const stretched = (letter: string) => letter + letter.toLowerCase().repeat(2);

const COLOR_NAME: Record<Color, string> = { red: 'красный', blue: 'синий', yellow: 'жёлтый' };

export const colorName = (c: Color) => COLOR_NAME[c];

/** Счёт яблочек вслух во время прогона: «Одно!», «Два!». */
export const countPhrase = (n: number) => `${capitalize(numberWord(n, 'n'))}!`;

export function taskPrompt(task: Task): string {
  switch (task.type) {
    case 'reach':
      return 'Построй дорожку до замка!';
    case 'deliverLetter':
      return `Привези букву ${task.letter}!`;
    case 'firstSound':
      return `Привези то, что начинается на звук ${stretched(task.letter)}!`;
    case 'buildWord':
      return `Собери слово ${task.word.toLowerCase()}!`;
    case 'countApples':
      return `Собери ${apples(task.count)}!`;
    case 'pattern':
      return `Продолжи узор: ${task.colors.slice(0, -1).map(colorName).join(', ')}… Что дальше?`;
  }
}

/** Задание уровня с воротами: к заданию добавляется ключик. */
export function levelPrompt(task: Task, locked: boolean): string {
  return locked ? `${taskPrompt(task)} И не забудь ключик!` : taskPrompt(task);
}

export function reasonPhrase(reason: Reason): string {
  switch (reason.kind) {
    case 'missingLetter':
      return `Мы не взяли букву ${reason.want}. Проведи дорожку через неё!`;
    case 'wrongLetter':
      return `Это буква ${reason.got}. А нам нужна буква ${reason.want}.`;
    case 'missingPicture':
      return `Найди то, что начинается на звук ${stretched(reason.want)}!`;
    case 'wrongPicture':
      return `${capitalize(letterInfo(reason.got).word)} начинается на звук ${stretched(reason.got)}. А нам нужен звук ${stretched(reason.want)}.`;
    case 'wrongWord':
      return `Получилось не то слово. Собери слово ${reason.want.toLowerCase()} по порядку!`;
    case 'wrongCount':
      return reason.got === 0
        ? `У нас нет яблочек, а нужно ${numberWord(reason.want, 'n')}.`
        : `У нас ${apples(reason.got)}, а нужно ${numberWord(reason.want, 'n')}.`;
    case 'wrongPattern':
      return `Узор не получился. Собери цветочки по порядку: ${reason.want.map(colorName).join(', ')}.`;
    case 'locked':
      return 'Ворота закрыты. Найди ключик!';
  }
}

export function itemPhrase(item: Item): string {
  switch (item.kind) {
    case 'letter':
      return `${item.letter} — ${letterInfo(item.letter).word}. ${stretched(item.letter)}`;
    case 'picture':
      return `${capitalize(letterInfo(item.letter).word)}.`;
    case 'apple':
      return 'Яблочко!';
    case 'flower':
      return `${capitalize(colorName(item.color))} цветочек!`;
    case 'key':
      return 'Ключик! Он открывает ворота.';
  }
}
```

- [ ] **Step 21: Запустить тесты фраз**

Run: `npm test -- src/content/phrases.test.ts`
Expected: PASS, 8 passed

- [ ] **Step 22: Спрайты ключа и ворот в `src/theme/pony/Things.tsx`**

Дописать в конец файла:

```tsx

export function Key({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <circle cx={50} cy={50} r={38} fill="#fef9c3" opacity={0.8} />
      <circle cx={34} cy={50} r={14} fill="none" stroke="#f59e0b" strokeWidth={8} />
      <rect x={46} y={46} width={36} height={8} rx={3} fill="#f59e0b" />
      <rect x={66} y={54} width={6} height={12} rx={2} fill="#f59e0b" />
      <rect x={76} y={54} width={6} height={9} rx={2} fill="#f59e0b" />
    </g>
  );
}

/** Решётка ворот с замочком поверх замка (§4.2). */
export function Gate({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      {[44, 50, 56].map((x) => (
        <rect key={x} x={x - 1.5} y={66} width={3} height={22} fill="#6b7280" />
      ))}
      <rect x={40} y={74} width={20} height={3} fill="#6b7280" />
      <rect x={42} y={50} width={16} height={13} rx={3} fill="#f59e0b" />
      <path d="M45 50 V45 a5 5 0 0 1 10 0 V50" fill="none" stroke="#f59e0b" strokeWidth={3} />
      <circle cx={50} cy={56} r={2} fill="#78350f" />
    </g>
  );
}
```

- [ ] **Step 23: Импорт в `src/ui/Board.tsx`**

Заменить:

```tsx
import { Flower } from '../theme/pony/Things';
```

на:

```tsx
import { Flower, Gate, Key } from '../theme/pony/Things';
```

- [ ] **Step 24: Ключ в `ItemSprite`**

Заменить:

```tsx
    case 'flower':
      return <Flower size={CELL} color={item.color} />;
```

на:

```tsx
    case 'flower':
      return <Flower size={CELL} color={item.color} />;
    case 'key':
      return <Key size={CELL} />;
```

- [ ] **Step 25: Ворота закрыты, пока ключ не подобран (Board сам смотрит в `picked`)**

Заменить:

```tsx
  const grid: Cell[] = [];
```

на:

```tsx
  const keyItem = level.items.find((it) => it.kind === 'key');
  // Ворота открываются, как только пони подобрала ключик во время прогона.
  const gateClosed = !!level.locked && !(keyItem && picked.has(key(keyItem.at)));
  const grid: Cell[] = [];
```

- [ ] **Step 26: Рисовать решётку на замке**

Заменить:

```tsx
        <Castle size={CELL} />
      </g>
```

на:

```tsx
        <Castle size={CELL} />
        {gateClosed && <Gate size={CELL} />}
      </g>
```

- [ ] **Step 27: Экран уровня: импорт `checkLevel` в `src/ui/LevelScreen.tsx`**

Заменить:

```tsx
import { checkTask } from '../core/tasks';
```

на:

```tsx
import { checkLevel } from '../core/tasks';
```

- [ ] **Step 28: Импорт `levelPrompt`**

Заменить:

```tsx
import { DEAD_END_PHRASE, GO_PHRASE, WIN_PHRASE, itemPhrase, reasonPhrase, taskPrompt } from '../content/phrases';
```

на:

```tsx
import { DEAD_END_PHRASE, GO_PHRASE, WIN_PHRASE, itemPhrase, levelPrompt, reasonPhrase } from '../content/phrases';
```

- [ ] **Step 29: Задание с ключиком при входе**

Заменить:

```tsx
    void speaker.say(taskPrompt(level.task));
```

на:

```tsx
    void speaker.say(levelPrompt(level.task, !!level.locked));
```

- [ ] **Step 30: Итог прогона через `checkLevel`**

Заменить:

```tsx
    const verdict = checkTask(level.task, collected(events));
```

на:

```tsx
    const verdict = checkLevel(level, collected(events));
```

- [ ] **Step 31: Повтор задания по значку**

Заменить:

```tsx
        <TaskBadge task={level.task} onSpeak={() => speakInBuild(taskPrompt(level.task))} />
```

на:

```tsx
        <TaskBadge task={level.task} onSpeak={() => speakInBuild(levelPrompt(level.task, !!level.locked))} />
```

- [ ] **Step 32: Запустить все тесты**

Run: `npm test`
Expected: PASS, 134 passed

- [ ] **Step 33: Проверить сборку**

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 34: Commit**

```bash
git add -A
git commit -m "feat(core): ключ и ворота — проверка, решатель, фразы, спрайты"
```


---

### Task 5: Программа с блоком 🔁

**Files:**
- Create: `src/core/program.ts`, `src/core/program.test.ts`
- Modify: `src/core/types.ts`

Спека §3.4. Программа — список блоков: стрелка или рамка `{ pattern, times }`. Дорожка, прогон, решатель и подсказка работают с **раскрытой** программой (`expand`), поэтому `run`/`solve`/`hint` не меняются. `compress` нужен тесту контента: проверить, что кратчайшее решение уровня-лесенки записывается с повтором заметно короче.

- [ ] **Step 1: Признак `allowRepeat` в `src/core/types.ts`**

Заменить:

```ts
  locked?: boolean;
}
```

на:

```ts
  locked?: boolean;
  /** На уровне доступен блок 🔁 (§3.4). */
  allowRepeat?: boolean;
}
```

- [ ] **Step 2: Написать падающий тест `src/core/program.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { compress, expand, locate, presses, usesRepeat, type Block } from './program';

const dir = (d: 'up' | 'down' | 'left' | 'right'): Block => ({ kind: 'dir', dir: d });
const stairs: Block[] = [dir('up'), { kind: 'repeat', pattern: ['right', 'up'], times: 3 }, dir('right')];

describe('program', () => {
  it('expands repeat blocks into steps', () => {
    expect(expand(stairs)).toEqual(['up', 'right', 'up', 'right', 'up', 'right', 'up', 'right']);
    expect(expand([])).toEqual([]);
  });

  it('knows whether a real repeat was used', () => {
    expect(usesRepeat(stairs)).toBe(true);
    expect(usesRepeat([dir('up'), { kind: 'repeat', pattern: ['right'], times: 1 }])).toBe(false);
    expect(usesRepeat([dir('up')])).toBe(false);
  });

  it('locates the block and the arrow inside a pattern for each step', () => {
    expect(locate(stairs, 0)).toEqual({ block: 0, inner: 0 });
    expect(locate(stairs, 1)).toEqual({ block: 1, inner: 0 });
    expect(locate(stairs, 4)).toEqual({ block: 1, inner: 1 });
    expect(locate(stairs, 7)).toEqual({ block: 2, inner: 0 });
    expect(locate(stairs, 8)).toBeNull();
  });

  it('counts presses: arrows plus 🔁 and ×N for each frame', () => {
    expect(presses(stairs)).toBe(1 + 4 + 1);
    expect(presses([dir('up'), dir('up')])).toBe(2);
  });

  it('compresses a staircase into one repeat frame', () => {
    const blocks = compress(['right', 'up', 'right', 'up', 'right', 'up', 'right', 'up', 'right'])!;
    expect(blocks).toEqual([{ kind: 'repeat', pattern: ['right', 'up'], times: 4 }, dir('right')]);
    expect(presses(blocks)).toBe(5);
  });

  it('finds no useful repeat in a short or irregular path', () => {
    expect(compress(['right', 'up', 'left'])).toBeNull();
    expect(compress(['right', 'right'])).toBeNull();
  });
});
```

- [ ] **Step 3: Убедиться, что тест падает**

Run: `npm test -- src/core/program.test.ts`
Expected: FAIL — `Error: Cannot find module './program'`

- [ ] **Step 4: Реализовать `src/core/program.ts`**

```ts
import type { Dir } from './types';

/** Узор 🔁 — от 1 до 3 стрелок (§3.4). */
export const MAX_PATTERN = 3;
export const REPEAT_TIMES = [2, 3, 4] as const;

/**
 * Блок программы: обычная стрелка или узор, повторённый times раз.
 * times = 1 у незакрытой рамки, пока ребёнок не нажал ×N.
 */
export type Block = { kind: 'dir'; dir: Dir } | { kind: 'repeat'; pattern: Dir[]; times: number };

/** Раскрытие программы в шаги дорожки. */
export function expand(blocks: readonly Block[]): Dir[] {
  return blocks.flatMap((b) =>
    b.kind === 'dir' ? [b.dir] : Array.from({ length: b.times }, () => b.pattern).flat(),
  );
}

/** Использован ли повтор (рамка, закрытая ×2 и больше). */
export function usesRepeat(blocks: readonly Block[]): boolean {
  return blocks.some((b) => b.kind === 'repeat' && b.times >= 2);
}

/** Какой блок и какая стрелка внутри узора отвечают за шаг step раскрытой дорожки. */
export function locate(blocks: readonly Block[], step: number): { block: number; inner: number } | null {
  let from = 0;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const len = b.kind === 'dir' ? 1 : b.pattern.length * b.times;
    if (step < from + len) return { block: i, inner: b.kind === 'dir' ? 0 : (step - from) % b.pattern.length };
    from += len;
  }
  return null;
}

/** Сколько нажатий нужно ребёнку, чтобы набрать программу: стрелки + 🔁 + ×N на каждую рамку. */
export function presses(blocks: readonly Block[]): number {
  return blocks.reduce((n, b) => n + (b.kind === 'dir' ? 1 : b.pattern.length + 2), 0);
}

/**
 * Лучшая запись дорожки с одной рамкой 🔁: та, что экономит больше всего нажатий.
 * null — повтор не помогает. Нужна тесту контента («лесенки», §3.4).
 */
export function compress(dirs: readonly Dir[]): Block[] | null {
  let best: Block[] | null = null;
  let bestPresses = dirs.length;
  for (let start = 0; start < dirs.length; start++) {
    for (let len = 1; len <= MAX_PATTERN; len++) {
      const pattern = dirs.slice(start, start + len);
      if (pattern.length < len) break;
      for (const times of REPEAT_TIMES) {
        const end = start + len * times;
        if (end > dirs.length) break;
        let same = true;
        for (let i = start; i < end && same; i++) same = dirs[i] === pattern[(i - start) % len];
        if (!same) break;
        const blocks: Block[] = [
          ...dirs.slice(0, start).map((dir): Block => ({ kind: 'dir', dir })),
          { kind: 'repeat', pattern: [...pattern], times },
          ...dirs.slice(end).map((dir): Block => ({ kind: 'dir', dir })),
        ];
        if (presses(blocks) < bestPresses) {
          best = blocks;
          bestPresses = presses(blocks);
        }
      }
    }
  }
  return best;
}
```

- [ ] **Step 5: Запустить тест**

Run: `npm test -- src/core/program.test.ts`
Expected: PASS, 6 passed

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(core): программа с блоком повтора — раскрытие, поиск шага, сжатие"
```


---

### Task 6: Звёзды для повтора и починки

**Files:**
- Modify: `src/core/stars.ts`, `src/core/stars.test.ts`

Спека §3.6 и §4.3. Длина — по раскрытой дорожке, сравнение с кратчайшим решением солвера (он о повторе не знает). На уровне с 🔁 без повтора — максимум 2. «Почини дорожку»: 3 за одну правку, иначе 2.

- [ ] **Step 1: Заменить `src/core/stars.test.ts` целиком**

```ts
import { describe, it, expect } from 'vitest';
import { fixStars, starsFor } from './stars';

describe('starsFor', () => {
  it('gives 3 for the shortest path', () => {
    expect(starsFor(5, 5)).toBe(3);
  });
  it('gives 2 for up to 2 extra steps', () => {
    expect(starsFor(6, 5)).toBe(2);
    expect(starsFor(7, 5)).toBe(2);
  });
  it('gives 1 otherwise', () => {
    expect(starsFor(8, 5)).toBe(1);
    expect(starsFor(9, 5)).toBe(1);
  });

  describe('on a repeat level', () => {
    it('gives 3 only when the repeat was used and the path is shortest', () => {
      expect(starsFor(9, 9, { usedRepeat: true })).toBe(3);
      expect(starsFor(9, 9, { usedRepeat: false })).toBe(2);
    });
    it('keeps the usual rule below 3', () => {
      expect(starsFor(11, 9, { usedRepeat: true })).toBe(2);
      expect(starsFor(11, 9, { usedRepeat: false })).toBe(2);
      expect(starsFor(12, 9, { usedRepeat: true })).toBe(1);
    });
  });
});

describe('fixStars', () => {
  it('gives 3 for a fix with one change and 2 otherwise', () => {
    expect(fixStars(1)).toBe(3);
    expect(fixStars(2)).toBe(2);
    expect(fixStars(5)).toBe(2);
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/core/stars.test.ts`
Expected: FAIL — `TypeError: (0 , fixStars) is not a function`

- [ ] **Step 3: Заменить `src/core/stars.ts` целиком**

```ts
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
```

- [ ] **Step 4: Запустить тест**

Run: `npm test -- src/core/stars.test.ts`
Expected: PASS, 6 passed

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(core): звёзды за повтор и за починку дорожки"
```


---

### Task 7: «Почини дорожку»: ядро

**Files:**
- Create: `src/core/fix.ts`, `src/core/fix.test.ts`
- Modify: `src/core/types.ts`

Спека §4.3. Заготовка `preset` может содержать стрелку в дерево/край — тогда «допустимая длина» `validLength` меньше длины программы, а пони пройдёт только допустимую часть. `replaceAt` меняет стрелку и обрезает недопустимый хвост (`cut` → «бум»). `wrongArrow` — первая стрелка, после которой дорожку уже не довести до правильного решения (решатель с префиксом) — её подсвечивает 💡. `singleFixes` нужен тесту контента.

- [ ] **Step 1: Поле `preset` в `src/core/types.ts`**

Заменить:

```ts
  allowRepeat?: boolean;
}
```

на:

```ts
  allowRepeat?: boolean;
  /** «Почини дорожку»: готовая дорожка с одной неверной стрелкой (§4.3). */
  preset?: Dir[];
}
```

- [ ] **Step 2: Написать падающий тест `src/core/fix.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { isSolved, replaceAt, singleFixes, validLength, wrongArrow } from './fix';
import { makeLevel } from './fixtures';

// 4×3, старт (0,1), замок (3,1), деревья на (2,1) и (0,0).
const level = makeLevel({ obstacles: [{ x: 2, y: 1 }, { x: 0, y: 0 }] });
// Верно: → ↑ → → ↓. В заготовке вторая стрелка «→» упирается в дерево.
const broken = ['right', 'right', 'right', 'right', 'down'] as const;

describe('fix the path', () => {
  it('measures the valid prefix', () => {
    expect(validLength(level, broken)).toBe(1);
    expect(validLength(level, ['right', 'up', 'right', 'right', 'down'])).toBe(5);
    expect(validLength(level, ['left'])).toBe(0);
  });

  it('stops counting after the castle', () => {
    const open = makeLevel();
    expect(validLength(open, ['right', 'right', 'right', 'up'])).toBe(3);
  });

  it('replaces an arrow and keeps a valid tail', () => {
    expect(replaceAt(level, broken, 1, 'up')).toEqual({
      dirs: ['right', 'up', 'right', 'right', 'down'],
      cut: false,
    });
  });

  it('cuts the tail with a bump when it becomes invalid', () => {
    expect(replaceAt(level, ['right', 'up', 'right', 'right', 'down'], 1, 'down')).toEqual({
      dirs: ['right', 'down', 'right', 'right'],
      cut: true,
    });
  });

  it('knows a solved path', () => {
    expect(isSolved(level, ['right', 'up', 'right', 'right', 'down'])).toBe(true);
    expect(isSolved(level, broken)).toBe(false);
    expect(isSolved(level, ['right', 'up'])).toBe(false);
  });

  it('finds the wrong arrow', () => {
    expect(wrongArrow(level, broken)).toBe(1);
  });

  it('finds a wrong arrow that leads into a dead end, not only into a wall', () => {
    const letter = makeLevel({
      items: [{ kind: 'letter', at: { x: 1, y: 0 }, letter: 'А' }],
      task: { type: 'deliverLetter', letter: 'А' },
    });
    // Вторая → проходит под буквой: после неё букву А уже не взять — дорожка не пускает назад.
    expect(wrongArrow(letter, ['right', 'right', 'up', 'right'])).toBe(1);
  });

  it('has no wrong arrow on a solved or merely unfinished path', () => {
    expect(wrongArrow(level, ['right', 'up', 'right', 'right', 'down'])).toBeNull();
    expect(wrongArrow(level, ['right', 'up'])).toBeNull();
  });

  it('lists single fixes', () => {
    expect(singleFixes(level, broken)).toEqual([{ index: 1, dir: 'up' }]);
  });
});
```

- [ ] **Step 3: Убедиться, что тест падает**

Run: `npm test -- src/core/fix.test.ts`
Expected: FAIL — `Error: Cannot find module './fix'`

- [ ] **Step 4: Реализовать `src/core/fix.ts`**

```ts
import type { Dir, Level } from './types';
import { canStep } from './path';
import { collected, run } from './run';
import { checkLevel } from './tasks';
import { solve } from './solver';

/**
 * Сколько первых стрелок образуют допустимую дорожку (не за край, не на препятствие,
 * не по своей клетке, не дальше замка). Остальные пони пройти не сможет.
 */
export function validLength(level: Level, dirs: readonly Dir[]): number {
  for (let i = 0; i < dirs.length; i++) {
    if (!canStep(level, dirs.slice(0, i), dirs[i])) return i;
  }
  return dirs.length;
}

/**
 * Замена стрелки index на d (§4.3). Хвост сохраняется, пока остаётся допустимым,
 * иначе обрезается — cut = true (UI играет «бум»).
 */
export function replaceAt(level: Level, dirs: readonly Dir[], index: number, d: Dir): { dirs: Dir[]; cut: boolean } {
  const next = [...dirs.slice(0, index), d, ...dirs.slice(index + 1)];
  const ok = validLength(level, next);
  return ok === next.length ? { dirs: next, cut: false } : { dirs: next.slice(0, ok), cut: true };
}

/** Дорожка допустима целиком, дошла до замка и выполняет задание. */
export function isSolved(level: Level, dirs: readonly Dir[]): boolean {
  if (validLength(level, dirs) !== dirs.length) return false;
  const events = run(level, dirs);
  return events[events.length - 1].type === 'arrive' && checkLevel(level, collected(events)).ok;
}

/**
 * Неверная стрелка — первая, после которой дорожку уже нельзя довести до правильного решения
 * (или в которую пони не может шагнуть). null — неверной стрелки нет: дорожка решена
 * или её можно просто достроить.
 */
export function wrongArrow(level: Level, dirs: readonly Dir[]): number | null {
  const valid = validLength(level, dirs);
  for (let i = 0; i < dirs.length; i++) {
    if (i >= valid) return i;
    if (solve(level, dirs.slice(0, i + 1)) === null) return i;
  }
  return null;
}

/** Все починки одной заменой: пары (стрелка, направление), после которых дорожка решена. */
export function singleFixes(level: Level, dirs: readonly Dir[]): { index: number; dir: Dir }[] {
  const out: { index: number; dir: Dir }[] = [];
  const all: Dir[] = ['up', 'right', 'down', 'left'];
  dirs.forEach((old, index) => {
    for (const d of all) {
      if (d === old) continue;
      const next = [...dirs.slice(0, index), d, ...dirs.slice(index + 1)];
      if (isSolved(level, next)) out.push({ index, dir: d });
    }
  });
  return out;
}
```

- [ ] **Step 5: Запустить тест**

Run: `npm test -- src/core/fix.test.ts`
Expected: PASS, 9 passed

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(core): починка дорожки — допустимая часть, замена стрелки, неверная стрелка"
```


---

### Task 8: Редактор программы (чистый редьюсер)

**Files:**
- Create: `src/core/editor.ts`, `src/core/editor.test.ts`

Все правила нажатий — обычные стрелки, рамка 🔁, ×N, выбор и замена стрелки в «почини дорожку», ⟲ и 🗑 — собраны в один редьюсер без React. `edit()` возвращает новое состояние и флаг `bump` (UI играет «бум»). Экран уровня (Task 15) только вызывает его.

Правила:
- обычный режим: стрелка добавляется, если `canStep`, иначе `bump`;
- 🔁 открывает пустую рамку (только при `allowRepeat`, не при открытой рамке и не на готовой дорожке); стрелки идут в узор (до 3) и **сразу рисуются** как первый проход; ×N проверяет, что остальные N−1 проходов допустимы — иначе `bump`, рамка остаётся открытой;
- ⟲: в открытой рамке убирает стрелку узора, пустую рамку закрывает; закрытую рамку убирает целиком; иначе — последнюю стрелку;
- «почини дорожку»: стрелку ленты можно выбрать, если до неё дорожка допустима; следующее направление заменяет её (одна правка); 🗑 возвращает заготовку и обнуляет счёт правок; дописывать стрелки можно, только когда вся программа допустима.

- [ ] **Step 1: Написать падающий тест `src/core/editor.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { edit, editorDirs, initEditor, type EditAction, type EditorState } from './editor';
import { makeLevel } from './fixtures';
import type { Level } from './types';

function apply(level: Level, actions: EditAction[], from = initEditor(level)): { state: EditorState; bumps: number } {
  let state = from;
  let bumps = 0;
  for (const a of actions) {
    const r = edit(level, state, a);
    state = r.state;
    if (r.bump) bumps++;
  }
  return { state, bumps };
}

// 6×5, старт внизу слева, замок вверху справа — «лесенка».
const stairs = makeLevel({ cols: 6, rows: 5, start: { x: 0, y: 4 }, castle: { x: 5, y: 0 }, allowRepeat: true });

describe('editor: plain arrows', () => {
  const level = makeLevel();
  it('appends valid arrows and bumps on invalid ones', () => {
    const { state, bumps } = apply(level, [{ type: 'dir', dir: 'right' }, { type: 'dir', dir: 'left' }]);
    expect(editorDirs(state)).toEqual(['right']);
    expect(bumps).toBe(1);
  });

  it('undoes and clears', () => {
    const { state } = apply(level, [
      { type: 'dir', dir: 'right' },
      { type: 'dir', dir: 'right' },
      { type: 'undo' },
    ]);
    expect(editorDirs(state)).toEqual(['right']);
    expect(editorDirs(apply(level, [{ type: 'clear' }], state).state)).toEqual([]);
  });

  it('refuses the repeat block where it is not allowed', () => {
    expect(apply(level, [{ type: 'repeat' }]).bumps).toBe(1);
  });
});

describe('editor: repeat 🔁', () => {
  it('builds a pattern in an open frame and expands it with ×N', () => {
    const { state, bumps } = apply(stairs, [
      { type: 'repeat' },
      { type: 'dir', dir: 'right' },
      { type: 'dir', dir: 'up' },
      { type: 'times', times: 4 },
      { type: 'dir', dir: 'right' },
    ]);
    expect(bumps).toBe(0);
    expect(state.open).toBe(false);
    expect(state.blocks).toEqual([
      { kind: 'repeat', pattern: ['right', 'up'], times: 4 },
      { kind: 'dir', dir: 'right' },
    ]);
    expect(editorDirs(state)).toHaveLength(9);
  });

  it('draws the first round of the pattern right away', () => {
    const { state } = apply(stairs, [{ type: 'repeat' }, { type: 'dir', dir: 'right' }]);
    expect(state.open).toBe(true);
    expect(editorDirs(state)).toEqual(['right']);
  });

  it('limits the pattern to three arrows', () => {
    const { bumps } = apply(stairs, [
      { type: 'repeat' },
      { type: 'dir', dir: 'right' },
      { type: 'dir', dir: 'right' },
      { type: 'dir', dir: 'up' },
      { type: 'dir', dir: 'up' },
    ]);
    expect(bumps).toBe(1);
  });

  it('bumps and keeps the frame open when ×N leaves the board', () => {
    const { state, bumps } = apply(stairs, [
      { type: 'repeat' },
      { type: 'dir', dir: 'up' },
      { type: 'dir', dir: 'up' },
      { type: 'times', times: 3 },
    ]);
    expect(bumps).toBe(1);
    expect(state.open).toBe(true);
    const closed = apply(stairs, [{ type: 'times', times: 2 }], state);
    expect(closed.bumps).toBe(0);
    expect(editorDirs(closed.state)).toEqual(['up', 'up', 'up', 'up']);
  });

  it('refuses ×N with an empty pattern and a second open frame', () => {
    expect(apply(stairs, [{ type: 'repeat' }, { type: 'times', times: 2 }]).bumps).toBe(1);
    expect(apply(stairs, [{ type: 'repeat' }, { type: 'repeat' }]).bumps).toBe(1);
  });

  it('undo takes arrows out of an open frame, then closes it', () => {
    const { state } = apply(stairs, [{ type: 'repeat' }, { type: 'dir', dir: 'right' }, { type: 'undo' }]);
    expect(state.open).toBe(true);
    expect(editorDirs(state)).toEqual([]);
    const closed = apply(stairs, [{ type: 'undo' }], state).state;
    expect(closed.open).toBe(false);
    expect(closed.blocks).toEqual([]);
  });

  it('undo removes a closed frame as a whole', () => {
    const { state } = apply(stairs, [
      { type: 'dir', dir: 'up' },
      { type: 'repeat' },
      { type: 'dir', dir: 'right' },
      { type: 'times', times: 3 },
      { type: 'undo' },
    ]);
    expect(editorDirs(state)).toEqual(['up']);
  });
});

describe('editor: fix the path', () => {
  // Деревья на (2,1) и (0,0); верно → ↑ → → ↓, в заготовке вторая стрелка упирается в дерево.
  const level: Level = makeLevel({
    obstacles: [{ x: 2, y: 1 }, { x: 0, y: 0 }],
    preset: ['right', 'right', 'right', 'right', 'down'],
  });

  it('starts from the preset', () => {
    expect(editorDirs(initEditor(level))).toEqual(level.preset);
  });

  it('selects an arrow and replaces it with one edit', () => {
    const { state, bumps } = apply(level, [{ type: 'select', index: 1 }, { type: 'dir', dir: 'up' }]);
    expect(bumps).toBe(0);
    expect(editorDirs(state)).toEqual(['right', 'up', 'right', 'right', 'down']);
    expect(state.edits).toBe(1);
    expect(state.selected).toBeNull();
  });

  it('cuts an invalid tail with a bump', () => {
    const { state, bumps } = apply(level, [{ type: 'select', index: 1 }, { type: 'dir', dir: 'down' }]);
    expect(bumps).toBe(1);
    expect(editorDirs(state)).toEqual(['right', 'down', 'right', 'right']);
  });

  it('does not select arrows beyond the broken one', () => {
    expect(apply(level, [{ type: 'select', index: 3 }]).bumps).toBe(1);
  });

  it('toggles the selection off on a second press', () => {
    const { state } = apply(level, [{ type: 'select', index: 1 }, { type: 'select', index: 1 }]);
    expect(state.selected).toBeNull();
  });

  it('refuses appending while the path is still broken', () => {
    expect(apply(level, [{ type: 'dir', dir: 'up' }]).bumps).toBe(1);
  });

  it('restores the preset on clear', () => {
    const { state } = apply(level, [{ type: 'select', index: 1 }, { type: 'dir', dir: 'up' }, { type: 'clear' }]);
    expect(editorDirs(state)).toEqual(level.preset);
    expect(state.edits).toBe(0);
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/core/editor.test.ts`
Expected: FAIL — `Error: Cannot find module './editor'`

- [ ] **Step 3: Реализовать `src/core/editor.ts`**

```ts
import type { Dir, Level } from './types';
import { canStep, isComplete } from './path';
import { expand, MAX_PATTERN, type Block } from './program';
import { replaceAt, validLength } from './fix';

/** Состояние набора программы на экране уровня — без React, чтобы проверять тестами. */
export interface EditorState {
  blocks: Block[];
  /** Последний блок — открытая рамка 🔁: стрелки идут в узор, ждём ×N. */
  open: boolean;
  /** «Почини дорожку»: выбранная стрелка ленты (индекс шага). */
  selected: number | null;
  /** Сколько правок сделано — для звёзд «почини дорожку» (§4.3). */
  edits: number;
}

export type EditAction =
  | { type: 'dir'; dir: Dir }
  | { type: 'undo' }
  | { type: 'clear' }
  | { type: 'repeat' }
  | { type: 'times'; times: number }
  | { type: 'select'; index: number };

/** bump — действие отклонено или дорожка обрезана: UI играет «бум» и трясёт кнопку. */
export interface EditResult {
  state: EditorState;
  bump: boolean;
}

const asBlocks = (dirs: readonly Dir[]): Block[] => dirs.map((dir) => ({ kind: 'dir', dir }));

export function initEditor(level: Level): EditorState {
  return { blocks: asBlocks(level.preset ?? []), open: false, selected: null, edits: 0 };
}

export function editorDirs(s: EditorState): Dir[] {
  return expand(s.blocks);
}

const reject = (state: EditorState): EditResult => ({ state, bump: true });
const accept = (state: EditorState): EditResult => ({ state, bump: false });

function addDir(level: Level, s: EditorState, d: Dir): EditResult {
  const dirs = editorDirs(s);
  if (s.selected !== null) {
    if (dirs[s.selected] === d) return accept({ ...s, selected: null });
    const { dirs: next, cut } = replaceAt(level, dirs, s.selected, d);
    return { state: { ...s, blocks: asBlocks(next), selected: null, edits: s.edits + 1 }, bump: cut };
  }
  if (validLength(level, dirs) < dirs.length || !canStep(level, dirs, d)) return reject(s);
  if (s.open) {
    const last = s.blocks[s.blocks.length - 1];
    if (last.kind !== 'repeat' || last.pattern.length >= MAX_PATTERN) return reject(s);
    const frame: Block = { ...last, pattern: [...last.pattern, d] };
    return accept({ ...s, blocks: [...s.blocks.slice(0, -1), frame] });
  }
  return accept({ ...s, blocks: [...s.blocks, { kind: 'dir', dir: d }], edits: s.edits + 1 });
}

function undo(s: EditorState): EditResult {
  const last = s.blocks[s.blocks.length - 1];
  if (!last) return accept(s);
  const rest = s.blocks.slice(0, -1);
  if (s.open && last.kind === 'repeat' && last.pattern.length > 0) {
    return accept({ ...s, blocks: [...rest, { ...last, pattern: last.pattern.slice(0, -1) }], selected: null });
  }
  // Пустая рамка закрывается; закрытая рамка 🔁 убирается целиком; обычная стрелка — одна.
  return accept({ ...s, blocks: rest, open: false, selected: null, edits: s.edits + 1 });
}

function closeRepeat(level: Level, s: EditorState, times: number): EditResult {
  const last = s.blocks[s.blocks.length - 1];
  if (!s.open || !last || last.kind !== 'repeat' || last.pattern.length === 0) return reject(s);
  const dirs = editorDirs(s);
  for (let k = 1; k < times; k++) {
    for (const d of last.pattern) {
      if (!canStep(level, dirs, d)) return reject(s);
      dirs.push(d);
    }
  }
  const frame: Block = { ...last, times };
  return accept({ ...s, blocks: [...s.blocks.slice(0, -1), frame], open: false, edits: s.edits + 1 });
}

export function edit(level: Level, s: EditorState, a: EditAction): EditResult {
  switch (a.type) {
    case 'dir':
      return addDir(level, s, a.dir);
    case 'undo':
      return undo(s);
    case 'clear':
      // На «почини дорожку» корзинка возвращает исходную дорожку, а не пустую.
      return accept(initEditor(level));
    case 'repeat': {
      if (!level.allowRepeat || s.open || isComplete(level, editorDirs(s))) return reject(s);
      return accept({ ...s, blocks: [...s.blocks, { kind: 'repeat', pattern: [], times: 1 }], open: true });
    }
    case 'times':
      return closeRepeat(level, s, a.times);
    case 'select': {
      const dirs = editorDirs(s);
      if (!level.preset || a.index >= dirs.length || a.index > validLength(level, dirs)) return reject(s);
      return accept({ ...s, selected: s.selected === a.index ? null : a.index });
    }
  }
}
```

- [ ] **Step 4: Запустить тест**

Run: `npm test -- src/core/editor.test.ts`
Expected: PASS, 17 passed

- [ ] **Step 5: Проверить типы**

Run: `npx tsc --noEmit`
Expected: без ошибок

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(core): редактор программы — стрелки, рамка 🔁, починка дорожки"
```


---

### Task 9: Картинки азбуки для всех 15 букв

**Files:**
- Modify: `src/theme/pony/pictures.tsx`, `src/theme/pony/Glade.tsx`
- Create: `src/theme/pony/pictures.test.ts`

Свои SVG (viewBox 0 0 100 100): сыр, эскимо, мяч, солнце, хомяк, шар, луна, нота, рыба, кот, торт, игла. `PICTURES` становится полным `Record`, и проверки `Pic &&` в полянке больше не нужны.

- [ ] **Step 1: Написать падающий тест `src/theme/pony/pictures.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { ALPHABET } from '../../content/alphabet';
import { PICTURES } from './pictures';

describe('pictures', () => {
  it('has a picture for every letter of the alphabet', () => {
    for (const l of ALPHABET) expect(PICTURES[l.picture], l.letter).toBeTypeOf('function');
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/theme/pony/pictures.test.ts`
Expected: FAIL — `AssertionError: Ы: expected undefined to be type of 'function'`

- [ ] **Step 3: Заменить `src/theme/pony/pictures.tsx` целиком**

```tsx
import type { ComponentType } from 'react';
import type { PictureId } from '../../content/alphabet';

function Watermelon() {
  return (
    <g>
      <path d="M8 40 A42 42 0 0 0 92 40 Z" fill="#16a34a" />
      <path d="M15 40 A35 35 0 0 0 85 40 Z" fill="#f87171" />
      {[30, 45, 55, 70].map((x, i) => (
        <ellipse key={x} cx={x} cy={i % 2 ? 58 : 52} rx={2.5} ry={4} fill="#1f2937" />
      ))}
    </g>
  );
}

function Duck() {
  return (
    <g>
      <ellipse cx={46} cy={66} rx={32} ry={20} fill="#facc15" />
      <circle cx={68} cy={38} r={16} fill="#facc15" />
      <polygon points="82,36 98,41 82,46" fill="#fb923c" />
      <circle cx={72} cy={34} r={3} fill="#1f2937" />
      <path d="M30 62 Q46 52 56 66" stroke="#eab308" strokeWidth={4} fill="none" />
    </g>
  );
}

function CloudPic() {
  return (
    <g fill="#fff" stroke="#60a5fa" strokeWidth={3}>
      <circle cx={34} cy={58} r={18} />
      <circle cx={56} cy={46} r={22} />
      <circle cx={74} cy={60} r={16} />
      <rect x={30} y={58} width={46} height={18} stroke="none" />
    </g>
  );
}

function Cheese() {
  return (
    <g>
      <path d="M10 70 L90 70 L90 40 L10 56 Z" fill="#fde047" stroke="#ca8a04" strokeWidth={3} strokeLinejoin="round" />
      <path d="M10 56 L90 40 L70 28 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth={3} strokeLinejoin="round" />
      <circle cx={34} cy={62} r={5} fill="#facc15" />
      <circle cx={60} cy={56} r={6} fill="#facc15" />
      <circle cx={78} cy={64} r={4} fill="#facc15" />
    </g>
  );
}

function Eskimo() {
  return (
    <g>
      <rect x={46} y={66} width={8} height={26} rx={3} fill="#d6a76c" />
      <rect x={30} y={12} width={40} height={58} rx={20} fill="#fbcfe8" />
      <path d="M30 40 V32 a20 20 0 0 1 40 0 V40 Q60 46 50 40 Q40 46 30 40 Z" fill="#7c2d12" />
      <circle cx={42} cy={24} r={3} fill="#fff" />
    </g>
  );
}

function Ball() {
  return (
    <g>
      <circle cx={50} cy={52} r={36} fill="#60a5fa" />
      <path d="M14 52 H86" stroke="#fff" strokeWidth={6} />
      <path d="M50 16 C 30 34, 30 70, 50 88" stroke="#facc15" strokeWidth={6} fill="none" />
      <path d="M50 16 C 70 34, 70 70, 50 88" stroke="#f472b6" strokeWidth={6} fill="none" />
    </g>
  );
}

function Sun() {
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={47} y={4} width={6} height={18} rx={3} fill="#f59e0b" transform={`rotate(${i * 45} 50 50)`} />
      ))}
      <circle cx={50} cy={50} r={26} fill="#facc15" />
      <circle cx={42} cy={46} r={3} fill="#1f2937" />
      <circle cx={58} cy={46} r={3} fill="#1f2937" />
      <path d="M40 58 Q50 66 60 58" stroke="#1f2937" strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
}

function Hamster() {
  return (
    <g>
      <ellipse cx={50} cy={60} rx={34} ry={28} fill="#fdba74" />
      <circle cx={28} cy={34} r={9} fill="#fdba74" />
      <circle cx={72} cy={34} r={9} fill="#fdba74" />
      <circle cx={28} cy={34} r={4} fill="#fda4af" />
      <circle cx={72} cy={34} r={4} fill="#fda4af" />
      <ellipse cx={50} cy={68} rx={20} ry={16} fill="#fff7ed" />
      <circle cx={40} cy={50} r={3.5} fill="#1f2937" />
      <circle cx={60} cy={50} r={3.5} fill="#1f2937" />
      <ellipse cx={50} cy={58} rx={4} ry={3} fill="#f472b6" />
    </g>
  );
}

function Balloon() {
  return (
    <g>
      <path d="M50 70 C 46 80, 56 86, 50 96" stroke="#64748b" strokeWidth={2} fill="none" />
      <ellipse cx={50} cy={38} rx={26} ry={32} fill="#f87171" />
      <polygon points="45,70 55,70 50,64" fill="#ef4444" />
      <ellipse cx={40} cy={26} rx={6} ry={10} fill="#fecaca" />
    </g>
  );
}

function Moon() {
  return (
    <g>
      <path d="M62 10 A40 40 0 1 0 90 66 A32 32 0 1 1 62 10 Z" fill="#fde047" stroke="#eab308" strokeWidth={3} />
      <circle cx={40} cy={62} r={4} fill="#facc15" />
      <circle cx={30} cy={44} r={3} fill="#facc15" />
    </g>
  );
}

function Note() {
  return (
    <g fill="#7c3aed">
      <ellipse cx={32} cy={76} rx={14} ry={10} transform="rotate(-20 32 76)" />
      <ellipse cx={72} cy={66} rx={14} ry={10} transform="rotate(-20 72 66)" />
      <rect x={42} y={18} width={6} height={58} />
      <rect x={82} y={8} width={6} height={58} />
      <polygon points="42,18 88,8 88,22 42,32" />
    </g>
  );
}

function Fish() {
  return (
    <g>
      <polygon points="14,30 34,50 14,70" fill="#fb923c" />
      <ellipse cx={56} cy={50} rx={32} ry={22} fill="#fdba74" />
      <path d="M48 34 Q56 50 48 66" stroke="#fb923c" strokeWidth={4} fill="none" />
      <circle cx={74} cy={44} r={4} fill="#1f2937" />
    </g>
  );
}

function Cat() {
  return (
    <g>
      <polygon points="22,40 26,10 46,30" fill="#9ca3af" />
      <polygon points="78,40 74,10 54,30" fill="#9ca3af" />
      <circle cx={50} cy={52} r={32} fill="#9ca3af" />
      <circle cx={38} cy={48} r={4} fill="#1f2937" />
      <circle cx={62} cy={48} r={4} fill="#1f2937" />
      <polygon points="46,58 54,58 50,63" fill="#f472b6" />
      <path d="M20 60 H40 M20 68 H40 M60 60 H80 M60 68 H80" stroke="#4b5563" strokeWidth={2} />
    </g>
  );
}

function Cake() {
  return (
    <g>
      <rect x={14} y={50} width={72} height={36} rx={6} fill="#fbcfe8" />
      <rect x={14} y={50} width={72} height={10} rx={5} fill="#fff" />
      <rect x={24} y={30} width={52} height={22} rx={5} fill="#f9a8d4" />
      <rect x={47} y={12} width={6} height={18} rx={2} fill="#60a5fa" />
      <ellipse cx={50} cy={10} rx={4} ry={6} fill="#f59e0b" />
      <circle cx={30} cy={70} r={4} fill="#ef4444" />
      <circle cx={50} cy={72} r={4} fill="#ef4444" />
      <circle cx={70} cy={70} r={4} fill="#ef4444" />
    </g>
  );
}

function Needle() {
  return (
    <g>
      <path d="M20 84 L80 18" stroke="#94a3b8" strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={76} cy={22} rx={3} ry={6} transform="rotate(42 76 22)" fill="#fff" />
      <path d="M76 22 C 92 40, 60 56, 74 76 S 60 92, 46 86" stroke="#f472b6" strokeWidth={3} fill="none" />
    </g>
  );
}

export const PICTURES: Record<PictureId, ComponentType> = {
  watermelon: Watermelon,
  duck: Duck,
  cloud: CloudPic,
  cheese: Cheese,
  eskimo: Eskimo,
  ball: Ball,
  sun: Sun,
  hamster: Hamster,
  balloon: Balloon,
  moon: Moon,
  note: Note,
  fish: Fish,
  cat: Cat,
  cake: Cake,
  needle: Needle,
};
```

- [ ] **Step 4: Убрать `Pic &&` из полянки с буквой в `src/theme/pony/Glade.tsx`**

Заменить:

```tsx
          {Pic && (
            <g transform="translate(54 32) scale(0.36)">
              <Pic />
            </g>
          )}
```

на:

```tsx
          <g transform="translate(54 32) scale(0.36)">
            <Pic />
          </g>
```

- [ ] **Step 5: Убрать `Pic &&` из полянки с картинкой**

Заменить:

```tsx
        Pic && (
          <g transform="translate(20 20) scale(0.6)">
            <Pic />
          </g>
        )
```

на:

```tsx
        <g transform="translate(20 20) scale(0.6)">
          <Pic />
        </g>
```

- [ ] **Step 6: Запустить тест**

Run: `npm test -- src/theme/pony/pictures.test.ts`
Expected: PASS, 1 passed

- [ ] **Step 7: Проверить сборку**

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(theme): картинки азбуки для всех 15 букв"
```


---

### Task 10: Правила контента и район 2 «Яблоневый сад»

**Files:**
- Modify: `src/content/levels/levels.test.ts`, `src/content/levels/index.ts`
- Create: `src/content/levels/district2.ts`

Тест контента получает все правила плана: картинка у каждой буквы уровня, Ы не в `firstSound`, яблочек 1–5, ровно один ключ на закрытом уровне, узор не короче трёх и все его цвета на поле, по 7 уровней на район; для `preset` — заготовка не решена, ровно одна неверная стрелка, починка одной заменой и её же находит `wrongArrow`; для `allowRepeat` — кратчайшее решение сжимается повтором минимум на 3 нажатия. Решаемость в бюджете и «только свои буквы» уже были.

Район 2 (Ы, Э, М): 2 яблочка → М → Э → 3 яблочка → ключ → узор → ключ + Ы.

- [ ] **Step 1: Заменить `src/content/levels/levels.test.ts` целиком**

```ts
import { describe, it, expect } from 'vitest';
import { LEVELS } from './index';
import { solve } from '../../core/solver';
import { inBounds, key } from '../../core/grid';
import { isSolved, singleFixes, wrongArrow } from '../../core/fix';
import { compress, presses } from '../../core/program';
import { letterInfo } from '../alphabet';
import { PICTURES } from '../../theme/pony/pictures';
import type { Level } from '../../core/types';

function lettersUsed(level: Level): string[] {
  const fromItems = level.items.flatMap((i) => (i.kind === 'letter' || i.kind === 'picture' ? [i.letter] : []));
  const t = level.task;
  const fromTask =
    t.type === 'deliverLetter' || t.type === 'firstSound' ? [t.letter] : t.type === 'buildWord' ? [...t.word] : [];
  return [...fromItems, ...fromTask];
}

describe('levels', () => {
  it('have unique ids', () => {
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
  });

  it('are 7 per district, districts in order', () => {
    const districts = [...new Set(LEVELS.map((l) => l.district))];
    districts.forEach((d, i) => {
      expect(d).toBe(i + 1);
      expect(LEVELS.slice(i * 7, i * 7 + 7).every((l) => l.district === d)).toBe(true);
    });
    expect(LEVELS).toHaveLength(districts.length * 7);
  });

  for (const level of LEVELS) {
    describe(level.id, () => {
      it('is solvable within the solver budget, fast', () => {
        // solve() возвращает null и при исчерпании бюджета узлов, так что non-null = решён в бюджете.
        const t0 = performance.now();
        const sol = solve(level);
        const ms = performance.now() - t0;
        expect(sol).not.toBeNull();
        expect(ms).toBeLessThan(50);
      });

      it('keeps every object on the board without overlaps', () => {
        const cells = [level.start, level.castle, ...level.obstacles, ...level.items.map((i) => i.at)];
        for (const c of cells) expect(inBounds(level, c)).toBe(true);
        expect(new Set(cells.map(key)).size).toBe(cells.length);
      });

      it('uses only letters learned so far, each with a picture', () => {
        for (const l of lettersUsed(level)) {
          const info = letterInfo(l);
          expect(info.district).toBeLessThanOrEqual(level.district);
          expect(PICTURES[info.picture]).toBeTypeOf('function');
        }
      });

      it('never asks for the first sound Ы', () => {
        const t = level.task;
        if (t.type === 'firstSound') expect(t.letter).not.toBe('Ы');
        for (const i of level.items) if (i.kind === 'picture') expect(i.letter).not.toBe('Ы');
      });

      it('counts apples from 1 to 5', () => {
        const t = level.task;
        if (t.type === 'countApples') {
          expect(t.count).toBeGreaterThanOrEqual(1);
          expect(t.count).toBeLessThanOrEqual(5);
        }
      });

      it('has exactly one key when locked and none otherwise', () => {
        const keys = level.items.filter((i) => i.kind === 'key').length;
        expect(keys).toBe(level.locked ? 1 : 0);
      });

      it('has a pattern of at least 3 flowers with all its colors on the field', () => {
        const t = level.task;
        if (t.type !== 'pattern') return;
        expect(t.colors.length).toBeGreaterThanOrEqual(3);
        for (const c of new Set(t.colors)) {
          expect(level.items.some((i) => i.kind === 'flower' && i.color === c)).toBe(true);
        }
      });

      if (level.preset) {
        const preset = level.preset;
        it('fix-the-path: the preset fails as it is', () => {
          expect(isSolved(level, preset)).toBe(false);
        });

        it('fix-the-path: exactly one wrong arrow, fixable by one change, found by the hint', () => {
          const fixes = singleFixes(level, preset);
          expect(fixes.length).toBeGreaterThan(0);
          const indices = new Set(fixes.map((f) => f.index));
          expect(indices.size).toBe(1);
          expect(wrongArrow(level, preset)).toBe(fixes[0].index);
        });
      }

      if (level.allowRepeat) {
        it('repeat: the shortest path is a staircase that 🔁 makes notably shorter', () => {
          const sol = solve(level)!;
          const blocks = compress(sol);
          expect(blocks).not.toBeNull();
          expect(presses(blocks!)).toBeLessThanOrEqual(sol.length - 3);
        });
      }
    });
  }
});
```

- [ ] **Step 2: Запустить тест на районе 1 — правила уже выполняются**

Run: `npm test -- src/content/levels`
Expected: PASS, 51 passed

- [ ] **Step 3: Создать `src/content/levels/district2.ts`**

```ts
import type { Level } from '../../core/types';

/** Яблоневый сад: Ы, Э, М; яблочки до трёх, ключ и ворота, узор. */
export const DISTRICT_2: Level[] = [
  {
    id: 'd2-1', district: 2, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [
      { kind: 'apple', at: { x: 1, y: 0 } },
      { kind: 'apple', at: { x: 3, y: 0 } },
    ],
    task: { type: 'countApples', count: 2 },
  },
  {
    id: 'd2-2', district: 2, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'Ы' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'М' },
    ],
    task: { type: 'deliverLetter', letter: 'М' },
  },
  {
    id: 'd2-3', district: 2, cols: 5, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 4, y: 3 },
    obstacles: [{ x: 2, y: 0 }, { x: 2, y: 2 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'Ы' },
      { kind: 'letter', at: { x: 0, y: 3 }, letter: 'Э' },
      { kind: 'letter', at: { x: 3, y: 1 }, letter: 'М' },
    ],
    task: { type: 'deliverLetter', letter: 'Э' },
  },
  {
    id: 'd2-4', district: 2, cols: 6, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 5, y: 0 },
    obstacles: [{ x: 2, y: 2 }, { x: 3, y: 1 }],
    items: [
      { kind: 'apple', at: { x: 1, y: 3 } },
      { kind: 'apple', at: { x: 1, y: 1 } },
      { kind: 'apple', at: { x: 4, y: 2 } },
      { kind: 'apple', at: { x: 4, y: 0 } },
    ],
    task: { type: 'countApples', count: 3 },
  },
  {
    id: 'd2-5', district: 2, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 0 }],
    items: [{ kind: 'key', at: { x: 1, y: 2 } }],
    task: { type: 'reach' },
    locked: true,
  },
  {
    id: 'd2-6', district: 2, cols: 6, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 5, y: 1 },
    obstacles: [],
    items: [
      { kind: 'flower', at: { x: 1, y: 1 }, color: 'red' },
      { kind: 'flower', at: { x: 2, y: 1 }, color: 'blue' },
      { kind: 'flower', at: { x: 3, y: 1 }, color: 'red' },
      { kind: 'flower', at: { x: 4, y: 0 }, color: 'red' },
      { kind: 'flower', at: { x: 4, y: 2 }, color: 'blue' },
    ],
    task: { type: 'pattern', colors: ['red', 'blue', 'red', 'blue'] },
  },
  {
    id: 'd2-7', district: 2, cols: 6, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 5, y: 3 },
    obstacles: [{ x: 1, y: 1 }, { x: 3, y: 2 }, { x: 4, y: 1 }],
    items: [
      { kind: 'key', at: { x: 0, y: 3 } },
      { kind: 'letter', at: { x: 3, y: 0 }, letter: 'Ы' },
      { kind: 'letter', at: { x: 2, y: 3 }, letter: 'Э' },
      { kind: 'letter', at: { x: 4, y: 3 }, letter: 'М' },
    ],
    task: { type: 'deliverLetter', letter: 'Ы' },
    locked: true,
  },
];
```

- [ ] **Step 4: Подключить район в `src/content/levels/index.ts`**

```ts
import type { Level } from '../../core/types';
import { DISTRICT_1 } from './district1';
import { DISTRICT_2 } from './district2';

export const LEVELS: Level[] = [...DISTRICT_1, ...DISTRICT_2];
```

- [ ] **Step 5: Запустить тест контента**

Run: `npm test -- src/content/levels`
Expected: PASS, 100 passed

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(content): район 2 «Яблоневый сад» и правила контента"
```


---

### Task 11: Район 3 «Цветочный луг»

**Files:**
- Create: `src/content/levels/district3.ts`
- Modify: `src/content/levels/index.ts`

С, Х, Ш: первый звук С → 4 яблочка → починка (стрелка в дерево) → первый звук Ш → 5 яблочек → починка (стрелка уводит к чужой букве и в край) → ключ + первый звук Х. Заготовки проверены тестом: у d3-3 и d3-6 единственная починка — вторая стрелка на ↑.

- [ ] **Step 1: Создать `src/content/levels/district3.ts`**

```ts
import type { Level } from '../../core/types';

/** Цветочный луг: С, Х, Ш; первый звук, счёт до пяти, «почини дорожку». */
export const DISTRICT_3: Level[] = [
  {
    id: 'd3-1', district: 3, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [
      { kind: 'picture', at: { x: 2, y: 0 }, letter: 'М' },
      { kind: 'picture', at: { x: 2, y: 2 }, letter: 'С' },
    ],
    task: { type: 'firstSound', letter: 'С' },
  },
  {
    id: 'd3-2', district: 3, cols: 6, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 5, y: 3 },
    obstacles: [{ x: 2, y: 1 }, { x: 3, y: 2 }],
    items: [
      { kind: 'apple', at: { x: 1, y: 0 } },
      { kind: 'apple', at: { x: 3, y: 0 } },
      { kind: 'apple', at: { x: 4, y: 1 } },
      { kind: 'apple', at: { x: 5, y: 2 } },
      { kind: 'apple', at: { x: 0, y: 3 } },
    ],
    task: { type: 'countApples', count: 4 },
  },
  {
    id: 'd3-3', district: 3, cols: 5, rows: 3,
    start: { x: 0, y: 2 }, castle: { x: 4, y: 0 },
    obstacles: [{ x: 2, y: 2 }, { x: 2, y: 0 }, { x: 0, y: 1 }],
    items: [],
    task: { type: 'reach' },
    // Верно: → ↑ → → ↑ →. Вторая стрелка ведёт в дерево.
    preset: ['right', 'right', 'right', 'right', 'up', 'right'],
  },
  {
    id: 'd3-4', district: 3, cols: 5, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 4, y: 3 },
    obstacles: [{ x: 1, y: 1 }, { x: 3, y: 2 }],
    items: [
      { kind: 'picture', at: { x: 2, y: 0 }, letter: 'Х' },
      { kind: 'picture', at: { x: 0, y: 2 }, letter: 'Ш' },
      { kind: 'picture', at: { x: 2, y: 2 }, letter: 'С' },
    ],
    task: { type: 'firstSound', letter: 'Ш' },
  },
  {
    id: 'd3-5', district: 3, cols: 6, rows: 5,
    start: { x: 0, y: 2 }, castle: { x: 5, y: 2 },
    obstacles: [{ x: 2, y: 2 }, { x: 3, y: 2 }],
    items: [
      { kind: 'apple', at: { x: 1, y: 1 } },
      { kind: 'apple', at: { x: 2, y: 1 } },
      { kind: 'apple', at: { x: 3, y: 1 } },
      { kind: 'apple', at: { x: 4, y: 1 } },
      { kind: 'apple', at: { x: 4, y: 3 } },
      { kind: 'apple', at: { x: 2, y: 4 } },
    ],
    task: { type: 'countApples', count: 5 },
  },
  {
    id: 'd3-6', district: 3, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'Х' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'Ш' },
    ],
    task: { type: 'deliverLetter', letter: 'Х' },
    // Верно: → ↑ → → ↓ →. Вторая стрелка ведёт к букве Ш, и дорожка упирается в край.
    preset: ['right', 'down', 'right', 'right', 'down', 'right'],
  },
  {
    id: 'd3-7', district: 3, cols: 6, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 5, y: 0 },
    obstacles: [{ x: 1, y: 2 }, { x: 3, y: 1 }, { x: 4, y: 2 }],
    items: [
      { kind: 'key', at: { x: 0, y: 0 } },
      { kind: 'picture', at: { x: 2, y: 0 }, letter: 'Х' },
      { kind: 'picture', at: { x: 3, y: 3 }, letter: 'Ш' },
      { kind: 'picture', at: { x: 2, y: 2 }, letter: 'М' },
    ],
    task: { type: 'firstSound', letter: 'Х' },
    locked: true,
  },
];
```

- [ ] **Step 2: Подключить район в `src/content/levels/index.ts`**

```ts
import type { Level } from '../../core/types';
import { DISTRICT_1 } from './district1';
import { DISTRICT_2 } from './district2';
import { DISTRICT_3 } from './district3';

export const LEVELS: Level[] = [...DISTRICT_1, ...DISTRICT_2, ...DISTRICT_3];
```

- [ ] **Step 3: Запустить тест контента**

Run: `npm test -- src/content/levels`
Expected: PASS, 153 passed

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(content): район 3 «Цветочный луг» — первый звук, счёт до пяти, починка"
```


---

### Task 12: Район 4 «Хрустальные горы»

**Files:**
- Create: `src/content/levels/district4.ts`
- Modify: `src/content/levels/index.ts`

Л, Н, Р: слова АУ, МА, узор (жёлтый-синий), МАМА, СОМ, НОС, ЛУНА. На каждом поле есть лишние буквы, которые нельзя брать.

- [ ] **Step 1: Создать `src/content/levels/district4.ts`**

```ts
import type { Level } from '../../core/types';

/** Хрустальные горы: Л, Н, Р; слова по порядку и узор. */
export const DISTRICT_4: Level[] = [
  {
    id: 'd4-1', district: 4, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'А' },
      { kind: 'letter', at: { x: 3, y: 1 }, letter: 'У' },
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'О' },
    ],
    task: { type: 'buildWord', word: 'АУ' },
  },
  {
    id: 'd4-2', district: 4, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'А' },
      { kind: 'letter', at: { x: 1, y: 0 }, letter: 'М' },
      { kind: 'letter', at: { x: 3, y: 0 }, letter: 'А' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'Р' },
    ],
    task: { type: 'buildWord', word: 'МА' },
  },
  {
    id: 'd4-3', district: 4, cols: 6, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 5, y: 1 },
    obstacles: [{ x: 3, y: 1 }],
    items: [
      { kind: 'flower', at: { x: 1, y: 1 }, color: 'yellow' },
      { kind: 'flower', at: { x: 2, y: 1 }, color: 'blue' },
      { kind: 'flower', at: { x: 2, y: 0 }, color: 'red' },
      { kind: 'flower', at: { x: 3, y: 0 }, color: 'yellow' },
      { kind: 'flower', at: { x: 2, y: 2 }, color: 'yellow' },
      { kind: 'flower', at: { x: 4, y: 0 }, color: 'red' },
      { kind: 'flower', at: { x: 4, y: 2 }, color: 'blue' },
    ],
    task: { type: 'pattern', colors: ['yellow', 'blue', 'yellow', 'blue'] },
  },
  {
    id: 'd4-4', district: 4, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'М' },
      { kind: 'letter', at: { x: 1, y: 0 }, letter: 'А' },
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'М' },
      { kind: 'letter', at: { x: 3, y: 0 }, letter: 'А' },
      { kind: 'letter', at: { x: 2, y: 1 }, letter: 'Н' },
    ],
    task: { type: 'buildWord', word: 'МАМА' },
  },
  {
    id: 'd4-5', district: 4, cols: 5, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 4, y: 3 },
    obstacles: [{ x: 1, y: 1 }, { x: 3, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'С' },
      { kind: 'letter', at: { x: 2, y: 1 }, letter: 'О' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'М' },
      { kind: 'letter', at: { x: 0, y: 2 }, letter: 'Н' },
      { kind: 'letter', at: { x: 4, y: 1 }, letter: 'О' },
    ],
    task: { type: 'buildWord', word: 'СОМ' },
  },
  {
    id: 'd4-6', district: 4, cols: 6, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 5, y: 0 },
    obstacles: [{ x: 2, y: 2 }, { x: 4, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 2 }, letter: 'Н' },
      { kind: 'letter', at: { x: 1, y: 0 }, letter: 'О' },
      { kind: 'letter', at: { x: 3, y: 0 }, letter: 'С' },
      { kind: 'letter', at: { x: 3, y: 3 }, letter: 'С' },
      { kind: 'letter', at: { x: 3, y: 2 }, letter: 'О' },
    ],
    task: { type: 'buildWord', word: 'НОС' },
  },
  {
    id: 'd4-7', district: 4, cols: 6, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 5, y: 3 },
    obstacles: [{ x: 2, y: 1 }, { x: 3, y: 2 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 0 }, letter: 'Л' },
      { kind: 'letter', at: { x: 3, y: 0 }, letter: 'У' },
      { kind: 'letter', at: { x: 4, y: 1 }, letter: 'Н' },
      { kind: 'letter', at: { x: 4, y: 3 }, letter: 'А' },
      { kind: 'letter', at: { x: 1, y: 2 }, letter: 'Р' },
      { kind: 'letter', at: { x: 2, y: 3 }, letter: 'А' },
    ],
    task: { type: 'buildWord', word: 'ЛУНА' },
  },
];
```

- [ ] **Step 2: Подключить район в `src/content/levels/index.ts`**

```ts
import type { Level } from '../../core/types';
import { DISTRICT_1 } from './district1';
import { DISTRICT_2 } from './district2';
import { DISTRICT_3 } from './district3';
import { DISTRICT_4 } from './district4';

export const LEVELS: Level[] = [...DISTRICT_1, ...DISTRICT_2, ...DISTRICT_3, ...DISTRICT_4];
```

- [ ] **Step 3: Запустить тест контента**

Run: `npm test -- src/content/levels`
Expected: PASS, 202 passed

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(content): район 4 «Хрустальные горы» — слова и узор"
```


---

### Task 13: Район 5 «Звёздный замок»

**Files:**
- Create: `src/content/levels/district5.ts`
- Modify: `src/content/levels/index.ts`, `src/content/levels/levels.test.ts`

К, Т, И: лесенка 🔁 → КОТ → лесенка 🔁 с буквой К → КИТ → лесенка 🔁 с яблочками → ТОРТ → лесенка 🔁 с буквой И. Лесенки окружены деревьями, так что кратчайший путь один и он сжимается повтором: d5-1 9→5 нажатий, d5-3 9→5, d5-5 10→6, d5-7 10→6.

- [ ] **Step 1: Создать `src/content/levels/district5.ts`**

```ts
import type { Level } from '../../core/types';

/** Звёздный замок: К, Т, И; блок 🔁 и слова КОТ, КИТ, ТОРТ. */
export const DISTRICT_5: Level[] = [
  {
    id: 'd5-1', district: 5, cols: 6, rows: 5,
    start: { x: 0, y: 4 }, castle: { x: 5, y: 0 },
    obstacles: [{ x: 0, y: 2 }, { x: 1, y: 1 }, { x: 2, y: 0 }, { x: 2, y: 4 }, { x: 3, y: 3 }, { x: 4, y: 2 }],
    items: [],
    task: { type: 'reach' },
    allowRepeat: true,
  },
  {
    id: 'd5-2', district: 5, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'К' },
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'О' },
      { kind: 'letter', at: { x: 3, y: 0 }, letter: 'Т' },
      { kind: 'letter', at: { x: 2, y: 1 }, letter: 'И' },
    ],
    task: { type: 'buildWord', word: 'КОТ' },
  },
  {
    id: 'd5-3', district: 5, cols: 7, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 6, y: 3 },
    obstacles: [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 3, y: 0 }, { x: 2, y: 2 }, { x: 3, y: 2 }, { x: 5, y: 1 }, { x: 4, y: 3 }, { x: 5, y: 3 }],
    items: [
      { kind: 'letter', at: { x: 4, y: 2 }, letter: 'К' },
      { kind: 'letter', at: { x: 0, y: 3 }, letter: 'Т' },
    ],
    task: { type: 'deliverLetter', letter: 'К' },
    allowRepeat: true,
  },
  {
    id: 'd5-4', district: 5, cols: 5, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 4, y: 3 },
    obstacles: [{ x: 1, y: 1 }, { x: 3, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'К' },
      { kind: 'letter', at: { x: 2, y: 1 }, letter: 'И' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'Т' },
      { kind: 'letter', at: { x: 0, y: 2 }, letter: 'О' },
      { kind: 'letter', at: { x: 4, y: 1 }, letter: 'К' },
    ],
    task: { type: 'buildWord', word: 'КИТ' },
  },
  {
    id: 'd5-5', district: 5, cols: 7, rows: 5,
    start: { x: 0, y: 4 }, castle: { x: 6, y: 0 },
    obstacles: [
      { x: 0, y: 3 }, { x: 1, y: 3 }, { x: 3, y: 4 }, { x: 2, y: 2 },
      { x: 3, y: 2 }, { x: 5, y: 3 }, { x: 4, y: 1 }, { x: 5, y: 1 },
    ],
    items: [
      { kind: 'apple', at: { x: 2, y: 3 } },
      { kind: 'apple', at: { x: 4, y: 2 } },
      { kind: 'apple', at: { x: 6, y: 1 } },
      { kind: 'apple', at: { x: 6, y: 4 } },
    ],
    task: { type: 'countApples', count: 3 },
    allowRepeat: true,
  },
  {
    id: 'd5-6', district: 5, cols: 6, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 5, y: 0 },
    obstacles: [{ x: 1, y: 2 }, { x: 3, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 3 }, letter: 'Т' },
      { kind: 'letter', at: { x: 2, y: 3 }, letter: 'О' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'Р' },
      { kind: 'letter', at: { x: 2, y: 1 }, letter: 'Т' },
      { kind: 'letter', at: { x: 0, y: 1 }, letter: 'К' },
      { kind: 'letter', at: { x: 0, y: 0 }, letter: 'И' },
    ],
    task: { type: 'buildWord', word: 'ТОРТ' },
  },
  {
    id: 'd5-7', district: 5, cols: 7, rows: 5,
    start: { x: 0, y: 0 }, castle: { x: 6, y: 4 },
    obstacles: [{ x: 1, y: 1 }, { x: 3, y: 0 }, { x: 3, y: 2 }, { x: 5, y: 1 }, { x: 5, y: 3 }, { x: 1, y: 3 }],
    items: [
      { kind: 'letter', at: { x: 4, y: 2 }, letter: 'И' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'Т' },
    ],
    task: { type: 'deliverLetter', letter: 'И' },
    allowRepeat: true,
  },
];
```

- [ ] **Step 2: Подключить район в `src/content/levels/index.ts`**

```ts
import type { Level } from '../../core/types';
import { DISTRICT_1 } from './district1';
import { DISTRICT_2 } from './district2';
import { DISTRICT_3 } from './district3';
import { DISTRICT_4 } from './district4';
import { DISTRICT_5 } from './district5';

export const LEVELS: Level[] = [...DISTRICT_1, ...DISTRICT_2, ...DISTRICT_3, ...DISTRICT_4, ...DISTRICT_5];
```

- [ ] **Step 3: Зафиксировать 35 уровней в `src/content/levels/levels.test.ts`**

Заменить:

```ts
  it('are 7 per district, districts in order', () => {
    const districts = [...new Set(LEVELS.map((l) => l.district))];
    districts.forEach((d, i) => {
      expect(d).toBe(i + 1);
      expect(LEVELS.slice(i * 7, i * 7 + 7).every((l) => l.district === d)).toBe(true);
    });
    expect(LEVELS).toHaveLength(districts.length * 7);
  });
```

на:

```ts
  it('are 7 per district, districts 1..5 in order', () => {
    expect(LEVELS).toHaveLength(35);
    for (let d = 1; d <= 5; d++) {
      expect(LEVELS.slice((d - 1) * 7, d * 7).every((l) => l.district === d)).toBe(true);
    }
  });
```

- [ ] **Step 4: Запустить все тесты**

Run: `npm test`
Expected: PASS, 403 passed

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(content): район 5 «Звёздный замок» — повтор и слова КОТ, КИТ, ТОРТ"
```


---

### Task 14: Значок задания заполняется во время прогона

**Files:**
- Modify: `src/ui/TaskBadge.tsx`, `src/ui/LevelScreen.tsx`, `src/styles.css`

Спека §4: корзинки и клеточки над замком заполняются по ходу, голос считает «Одно! Два! Три!». Значок получает подобранные предметы `got`; клеточка с чужой буквой/цветом краснеет. Для ворот — замочек 🔒, который становится 🔓, когда пони берёт ключ.

- [ ] **Step 1: Заменить `src/ui/TaskBadge.tsx` целиком**

```tsx
import type { ReactNode } from 'react';
import type { Item, Task } from '../core/types';
import { colorsOf, hasKey } from '../core/tasks';
import { letterInfo } from '../content/alphabet';
import { PICTURES } from '../theme/pony/pictures';
import { FLOWER_FILL } from '../theme/pony/Things';

/** Клеточка над замком: пустая (бледная подсказка) или заполненная во время прогона (§4). */
function Slot({ filled, wrong = false, children }: { filled: boolean; wrong?: boolean; children: ReactNode }) {
  const cls = ['slot', filled && 'slot--filled', wrong && 'slot--wrong'].filter(Boolean).join(' ');
  return <span className={cls}>{children}</span>;
}

function PictureIcon({ letter }: { letter: string }) {
  const Pic = PICTURES[letterInfo(letter).picture];
  return (
    <svg className="slot__pic" viewBox="0 0 100 100" aria-hidden="true">
      <Pic />
    </svg>
  );
}

function Dot({ fill }: { fill: string }) {
  return <span className="slot__dot" style={{ background: fill }} />;
}

function letters(got: readonly Item[], kind: 'letter' | 'picture'): string[] {
  return got.flatMap((i) => (i.kind === kind ? [i.letter] : []));
}

function TaskIcon({ task, got }: { task: Task; got: readonly Item[] }) {
  switch (task.type) {
    case 'reach':
      return <span>🏰</span>;
    case 'deliverLetter': {
      const picked = letters(got, 'letter')[0];
      return (
        <Slot filled={picked !== undefined} wrong={picked !== undefined && picked !== task.letter}>
          <span className="task__letter">{picked ?? task.letter}</span>
        </Slot>
      );
    }
    case 'firstSound': {
      const picked = letters(got, 'picture')[0];
      return (
        <>
          <span>👄</span>
          <span className="task__letter">{task.letter}</span>
          <Slot filled={picked !== undefined} wrong={picked !== undefined && picked !== task.letter}>
            {picked ? <PictureIcon letter={picked} /> : <span className="slot__q">?</span>}
          </Slot>
        </>
      );
    }
    case 'buildWord': {
      const picked = letters(got, 'letter');
      return (
        <>
          {[...task.word].map((ch, i) => (
            <Slot key={i} filled={i < picked.length} wrong={i < picked.length && picked[i] !== ch}>
              <span className="task__letter">{picked[i] ?? ch}</span>
            </Slot>
          ))}
        </>
      );
    }
    case 'countApples': {
      const n = got.filter((i) => i.kind === 'apple').length;
      return (
        <>
          {Array.from({ length: task.count }, (_, i) => (
            <Slot key={i} filled={i < n}>
              {i < n ? '🍎' : '🧺'}
            </Slot>
          ))}
        </>
      );
    }
    case 'pattern': {
      const picked = colorsOf(got);
      const last = task.colors.length - 1;
      return (
        <>
          {task.colors.map((c, i) => {
            const shown = picked[i] ?? (i < last ? c : null);
            return (
              <Slot key={i} filled={i < picked.length} wrong={i < picked.length && picked[i] !== c}>
                {shown ? <Dot fill={FLOWER_FILL[shown]} /> : <span className="slot__q">?</span>}
              </Slot>
            );
          })}
        </>
      );
    }
  }
}

interface Props {
  task: Task;
  locked: boolean;
  /** Подобранное во время прогона — клеточки заполняются по ходу (§4). */
  got: readonly Item[];
  onSpeak(): void;
}

export function TaskBadge({ task, locked, got, onSpeak }: Props) {
  return (
    <button className="task" onClick={onSpeak} aria-label="Повторить задание">
      {locked && <span className="task__lock">{hasKey(got) ? '🔓' : '🔒'}</span>}
      <TaskIcon task={task} got={got} />
      <span>🔊</span>
    </button>
  );
}
```

- [ ] **Step 2: Импорт `Item` в `src/ui/LevelScreen.tsx`**

Заменить:

```tsx
import type { Cell, Dir, Level } from '../core/types';
```

на:

```tsx
import type { Cell, Dir, Item, Level } from '../core/types';
```

- [ ] **Step 3: Импорт `countPhrase`**

Заменить:

```tsx
import { DEAD_END_PHRASE, GO_PHRASE, WIN_PHRASE, itemPhrase, levelPrompt, reasonPhrase } from '../content/phrases';
```

на:

```tsx
import { DEAD_END_PHRASE, GO_PHRASE, WIN_PHRASE, countPhrase, itemPhrase, levelPrompt, reasonPhrase } from '../content/phrases';
```

- [ ] **Step 4: Состояние `got`**

Заменить:

```tsx
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
```

на:

```tsx
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  /** Подобранное за прогон по порядку — для живого значка задания. */
  const [got, setGot] = useState<Item[]>([]);
```

- [ ] **Step 5: Счётчик яблочек в `go()`**

Заменить:

```tsx
    const events = run(level, dirs);
```

на:

```tsx
    const events = run(level, dirs);
    let apples = 0;
```

- [ ] **Step 6: Подбор: заполнить значок и посчитать яблочко вслух**

Заменить:

```tsx
      } else if (e.type === 'pickup') {
        setPicked((p) => new Set(p).add(key(e.item.at)));
        sfx.pop();
        await wait(200);
      }
```

на:

```tsx
      } else if (e.type === 'pickup') {
        setPicked((p) => new Set(p).add(key(e.item.at)));
        setGot((g) => [...g, e.item]);
        sfx.pop();
        // Голос считает яблочки: «Одно! Два! Три!» (§4).
        if (e.item.kind === 'apple') void speaker.say(countPhrase(++apples));
        await wait(200);
      }
```

- [ ] **Step 7: Сброс `got` после неудачи**

Заменить:

```tsx
    setPicked(new Set());
    setActiveStep(null);
```

на:

```tsx
    setPicked(new Set());
    setGot([]);
    setActiveStep(null);
```

- [ ] **Step 8: Передать `got` и `locked` в значок**

Заменить:

```tsx
        <TaskBadge task={level.task} onSpeak={() => speakInBuild(levelPrompt(level.task, !!level.locked))} />
```

на:

```tsx
        <TaskBadge
          task={level.task}
          locked={!!level.locked}
          got={got}
          onSpeak={() => speakInBuild(levelPrompt(level.task, !!level.locked))}
        />
```

- [ ] **Step 9: Плотнее значок в `src/styles.css`: в `.task` `gap: 10px`**

Заменить:

```css
  gap: 16px;
  border: none;
  background: #fff;
  border-radius: 28px;
```

на:

```css
  gap: 10px;
  border: none;
  background: #fff;
  border-radius: 28px;
```

- [ ] **Step 10: Стили клеточек в конец `src/styles.css`**

Дописать в конец файла:

```css

.task__lock { font-size: 44px; }
.slot {
  display: inline-grid;
  place-items: center;
  min-width: 64px;
  height: 72px;
  padding: 0 4px;
  border-radius: 16px;
  border: 3px dashed #c4b5fd;
  background: #f5f3ff;
  opacity: 0.55;
}
.slot--filled { opacity: 1; border-style: solid; background: #fff; animation: pop 0.3s; }
.slot--wrong { border-color: #f87171; background: #fee2e2; }
.slot__pic { width: 56px; height: 56px; }
.slot__dot { width: 40px; height: 40px; border-radius: 50%; }
.slot__q { font-size: 44px; font-weight: 800; color: var(--violet); }
```

- [ ] **Step 11: Проверить сборку**

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 12: Запустить все тесты**

Run: `npm test`
Expected: PASS, 403 passed

- [ ] **Step 13: Commit**

```bash
git add -A
git commit -m "feat(ui): значок задания заполняется во время прогона, голос считает яблочки"
```


---

### Task 15: Экран уровня на редакторе программы

**Files:**
- Modify: `src/content/phrases.ts`, `src/ui/LevelScreen.tsx`

Экран хранит `EditorState` вместо `Dir[]`; все нажатия идут через `edit()`. Пони идёт только по допустимой части (`validLength`), после неё — «бум» (сломанная стрелка заготовки). Звёзды: `fixStars(edits)` для `preset`, иначе `starsFor` с правилом повтора. На входе в «почини дорожку» звучит «Дорожка сломалась!…» и задание. Лента и пульт пока прежние — в Task 16–17 они получат рамку, выбор стрелки и ×N.

- [ ] **Step 1: Фраза для «почини дорожку» в `src/content/phrases.ts`**

Заменить:

```ts
export const GO_PHRASE = 'Дорожка готова! Нажми зелёную кнопку!';
```

на:

```ts
export const GO_PHRASE = 'Дорожка готова! Нажми зелёную кнопку!';
export const FIX_PROMPT = 'Дорожка сломалась! Найди неверную стрелку и почини её.';
```

- [ ] **Step 2: Заменить `src/ui/LevelScreen.tsx` целиком**

```tsx
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Cell, Dir, Item, Level } from '../core/types';
import { isComplete, pathCells } from '../core/path';
import { collected, run } from '../core/run';
import { checkLevel } from '../core/tasks';
import { hint, solve } from '../core/solver';
import { fixStars, starsFor } from '../core/stars';
import { key, move } from '../core/grid';
import { usesRepeat } from '../core/program';
import { validLength } from '../core/fix';
import { edit, editorDirs, initEditor, type EditAction, type EditorState } from '../core/editor';
import {
  DEAD_END_PHRASE,
  FIX_PROMPT,
  GO_PHRASE,
  WIN_PHRASE,
  countPhrase,
  itemPhrase,
  levelPrompt,
  reasonPhrase,
} from '../content/phrases';
import type { PonyMood } from '../theme/pony/Pony';
import { sfx, speaker } from './services';
import { Board } from './Board';
import { Controls } from './Controls';
import { ProgramStrip } from './ProgramStrip';
import { ResultOverlay } from './ResultOverlay';
import { TaskBadge } from './TaskBadge';

const STEP_MS = 500;
const SAD_MIN_MS = 1500;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

type Phase = 'build' | 'running' | 'done';

interface Props {
  level: Level;
  hasNext: boolean;
  onComplete(stars: number): void;
  onNext(): void;
  onReplay(): void;
  onMap(): void;
}

export function LevelScreen({ level, hasNext, onComplete, onNext, onReplay, onMap }: Props) {
  const [editor, setEditor] = useState<EditorState>(() => initEditor(level));
  const [phase, setPhase] = useState<Phase>('build');
  const [ponyAt, setPonyAt] = useState<Cell>(level.start);
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  /** Подобранное за прогон по порядку — для живого значка задания. */
  const [got, setGot] = useState<Item[]>([]);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [mood, setMood] = useState<PonyMood>('idle');
  const [hintCell, setHintCell] = useState<Cell | null>(null);
  const [undoPulse, setUndoPulse] = useState(false);
  /** n растёт при каждом ударе — кнопка перемонтируется, и анимация тряски начинается заново. */
  const [shake, setShake] = useState<{ dir: Dir; n: number } | null>(null);
  const shakeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [stars, setStars] = useState(0);
  const alive = useRef(true);

  const shortest = useMemo(() => solve(level)?.length ?? Number.POSITIVE_INFINITY, [level]);
  const dirs = useMemo(() => editorDirs(editor), [editor]);
  const valid = useMemo(() => validLength(level, dirs), [level, dirs]);
  const validDirs = useMemo(() => dirs.slice(0, valid), [dirs, valid]);
  const cells = useMemo(() => pathCells(level, validDirs), [level, validDirs]);
  const prompt = levelPrompt(level.task, !!level.locked);

  useEffect(() => {
    alive.current = true;
    void speaker.say(level.preset ? `${FIX_PROMPT} ${prompt}` : prompt);
    return () => {
      alive.current = false;
      speaker.cancel();
      clearTimeout(shakeTimer.current);
    };
  }, [level]);

  /** Озвучка по нажатию только при строительстве: во время прогона и итога она оборвала бы фразу исхода. */
  function speakInBuild(text: string) {
    if (phase !== 'build') return;
    void speaker.say(text);
  }

  function clearHint() {
    setHintCell(null);
    setUndoPulse(false);
  }

  function bump(d: Dir | null) {
    sfx.bump();
    if (!d) return;
    setShake((prev) => ({ dir: d, n: (prev?.n ?? 0) + 1 }));
    clearTimeout(shakeTimer.current);
    shakeTimer.current = setTimeout(() => setShake(null), 400);
  }

  function apply(action: EditAction) {
    if (phase !== 'build') return;
    const r = edit(level, editor, action);
    clearHint();
    setEditor(r.state);
    if (r.bump) bump(action.type === 'dir' ? action.dir : null);
    else if (action.type === 'dir' || action.type === 'times') sfx.pop();
  }

  function showHint() {
    if (phase !== 'build') return;
    clearHint();
    const h = hint(level, validDirs);
    if (h.kind === 'step') {
      setHintCell(move(cells[cells.length - 1], h.dir));
    } else if (h.kind === 'undo') {
      // Подсвечиваем первую клетку, которую надо убрать, и мигаем кнопкой «Назад».
      setHintCell(h.remove > 0 ? h.cell : null);
      setUndoPulse(true);
    } else {
      void speaker.say(GO_PHRASE);
    }
  }

  function resetRun() {
    setPonyAt(level.start);
    setPicked(new Set());
    setGot([]);
    setActiveStep(null);
    setMood('idle');
    setPhase('build');
  }

  /** Грустная пони видна не меньше SAD_MIN_MS, даже если озвучки нет (нет русского голоса). */
  function sadPause(text: string) {
    return Promise.all([speaker.say(text), wait(SAD_MIN_MS)]);
  }

  async function go() {
    if (phase !== 'build') return;
    clearHint();
    setPhase('running');
    setMood('idle');
    const events = run(level, validDirs);
    let apples = 0;
    for (const e of events) {
      if (!alive.current) return;
      if (e.type === 'step') {
        setPonyAt(e.at);
        setActiveStep(e.index);
        sfx.step();
        await wait(STEP_MS);
      } else if (e.type === 'pickup') {
        setPicked((p) => new Set(p).add(key(e.item.at)));
        setGot((g) => [...g, e.item]);
        sfx.pop();
        // Голос считает яблочки: «Одно! Два! Три!» (§4).
        if (e.item.kind === 'apple') void speaker.say(countPhrase(++apples));
        await wait(200);
      }
    }
    if (!alive.current) return;
    // Сломанная стрелка «почини дорожку»: пони упирается в дерево или край.
    if (valid < dirs.length) sfx.bump();

    const last = events[events.length - 1];
    if (last.type === 'deadEnd') {
      setMood('sad');
      sfx.sad();
      await sadPause(DEAD_END_PHRASE);
      if (alive.current) resetRun();
      return;
    }

    const verdict = checkLevel(level, collected(events));
    if (!verdict.ok) {
      setMood('sad');
      sfx.sad();
      await sadPause(reasonPhrase(verdict.reason));
      if (alive.current) resetRun();
      return;
    }

    const earned = level.preset
      ? fixStars(editor.edits)
      : starsFor(validDirs.length, shortest, level.allowRepeat ? { usedRepeat: usesRepeat(editor.blocks) } : undefined);
    setMood('happy');
    setStars(earned);
    setPhase('done');
    sfx.win();
    onComplete(earned);
    void speaker.say(WIN_PHRASE);
  }

  return (
    <div className="level">
      <header className="level__top">
        <button className="btn btn--round" onClick={onMap} aria-label="Карта">
          🗺️
        </button>
        <TaskBadge task={level.task} locked={!!level.locked} got={got} onSpeak={() => speakInBuild(prompt)} />
      </header>
      <div className="level__field" style={{ '--cols': level.cols, '--rows': level.rows } as CSSProperties}>
        <Board
          level={level}
          cells={cells}
          ponyAt={ponyAt}
          picked={picked}
          hintCell={hintCell}
          mood={mood}
          onItemTap={(item) => speakInBuild(itemPhrase(item))}
        />
      </div>
      <ProgramStrip dirs={dirs} active={activeStep} />
      <Controls
        disabled={phase !== 'build'}
        arrowsDisabled={editor.selected === null && isComplete(level, validDirs)}
        shakeDir={shake?.dir ?? null}
        shakeId={shake?.n ?? 0}
        undoPulse={undoPulse}
        onDir={(dir) => apply({ type: 'dir', dir })}
        onUndo={() => apply({ type: 'undo' })}
        onClear={() => apply({ type: 'clear' })}
        onHint={showHint}
        onGo={() => void go()}
      />
      {phase === 'done' && (
        <ResultOverlay stars={stars} hasNext={hasNext} onNext={onNext} onReplay={onReplay} onMap={onMap} />
      )}
    </div>
  );
}
```

- [ ] **Step 3: Проверить сборку**

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 4: Запустить все тесты**

Run: `npm test`
Expected: PASS, 403 passed

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(ui): экран уровня на редакторе программы, звёзды за повтор и починку"
```


---

### Task 16: Лента программы: рамка 🔁 и выбор стрелки

**Files:**
- Modify: `src/ui/ProgramStrip.tsx`, `src/ui/LevelScreen.tsx`, `src/styles.css`

Рамка повтора — фиолетовая рамка с 🔁 слева и бейджем «×3» справа (открытая — пунктир и «×?»). Во время прогона подсвечивается стрелка внутри узора (`locate`). В «почини дорожку» стрелки — кнопки: до сломанной включительно их можно выбрать, после — бледные; 💡 мигает неверной стрелкой (`wrongArrow`).

- [ ] **Step 1: Заменить `src/ui/ProgramStrip.tsx` целиком**

```tsx
import { useEffect, useRef } from 'react';
import type { Dir } from '../core/types';
import { locate, type Block } from '../core/program';
import { ARROW } from './arrows';

interface Props {
  blocks: readonly Block[];
  /** Текущий шаг прогона (индекс в раскрытой дорожке). */
  active: number | null;
  /** Открыта ли последняя рамка 🔁. */
  open: boolean;
  /** «Почини дорожку»: стрелки ленты нажимаются. */
  selectable: boolean;
  selected: number | null;
  /** Стрелки с этого индекса пони пройти не может — они бледные. */
  validLength: number;
  /** Подсказка: неверная стрелка мигает. */
  hinted: number | null;
  onSelect(index: number): void;
}

export function ProgramStrip({ blocks, active, open, selectable, selected, validLength, hinted, onSelect }: Props) {
  const activeRef = useRef<HTMLElement>(null);
  const at = active === null ? null : locate(blocks, active);

  // Во время прогона держим текущую стрелку в поле зрения, если лента не помещается.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
  }, [active]);

  /** Индекс первого шага каждого блока в раскрытой дорожке. */
  const starts: number[] = [];
  blocks.reduce((from, b) => {
    starts.push(from);
    return from + (b.kind === 'dir' ? 1 : b.pattern.length * b.times);
  }, 0);

  function chip(d: Dir, key: string, step: number, isActive: boolean) {
    const cls = [
      'strip__chip',
      isActive && 'strip__chip--active',
      step === selected && 'strip__chip--selected',
      step === hinted && 'strip__chip--hint',
      step >= validLength && 'strip__chip--faded',
    ]
      .filter(Boolean)
      .join(' ');
    const ref = isActive ? (el: HTMLElement | null) => void (activeRef.current = el) : undefined;
    if (selectable && step <= validLength) {
      return (
        <button key={key} ref={ref} className={cls} onClick={() => onSelect(step)} aria-label="Стрелка">
          {ARROW[d]}
        </button>
      );
    }
    return (
      <span key={key} ref={ref} className={cls}>
        {ARROW[d]}
      </span>
    );
  }

  return (
    <div className="strip" aria-label="Программа">
      {blocks.map((b, i) =>
        b.kind === 'dir' ? (
          chip(b.dir, String(i), starts[i], at?.block === i)
        ) : (
          <span key={i} className={open && i === blocks.length - 1 ? 'strip__frame strip__frame--open' : 'strip__frame'}>
            <span className="strip__badge">🔁</span>
            {b.pattern.map((d, j) => chip(d, `${i}-${j}`, starts[i] + j, at?.block === i && at.inner === j))}
            <span className="strip__badge">{open && i === blocks.length - 1 ? '×?' : `×${b.times}`}</span>
          </span>
        ),
      )}
    </div>
  );
}
```

- [ ] **Step 2: Импорт `wrongArrow` в `src/ui/LevelScreen.tsx`**

Заменить:

```tsx
import { validLength } from '../core/fix';
```

на:

```tsx
import { validLength, wrongArrow } from '../core/fix';
```

- [ ] **Step 3: Состояние подсказки в ленте**

Заменить:

```tsx
  const [hintCell, setHintCell] = useState<Cell | null>(null);
```

на:

```tsx
  const [hintCell, setHintCell] = useState<Cell | null>(null);
  const [hintArrow, setHintArrow] = useState<number | null>(null);
```

- [ ] **Step 4: Сброс подсказки в `clearHint`**

Заменить:

```tsx
    setHintCell(null);
    setUndoPulse(false);
```

на:

```tsx
    setHintCell(null);
    setHintArrow(null);
    setUndoPulse(false);
```

- [ ] **Step 5: 💡 на «почини дорожку» показывает неверную стрелку**

Заменить:

```tsx
    clearHint();
    const h = hint(level, validDirs);
```

на:

```tsx
    clearHint();
    if (level.preset) {
      const wrong = wrongArrow(level, dirs);
      if (wrong !== null) {
        setHintArrow(wrong);
        return;
      }
    }
    const h = hint(level, validDirs);
```

- [ ] **Step 6: Новые свойства ленты**

Заменить:

```tsx
      <ProgramStrip dirs={dirs} active={activeStep} />
```

на:

```tsx
      <ProgramStrip
        blocks={editor.blocks}
        active={activeStep}
        open={editor.open}
        selectable={!!level.preset && phase === 'build'}
        selected={editor.selected}
        validLength={valid}
        hinted={hintArrow}
        onSelect={(index) => apply({ type: 'select', index })}
      />
```

- [ ] **Step 7: В `.strip` (`src/styles.css`) — место для рамки**

Заменить:

```css
  height: 72px;
  max-width: 100%;
```

на:

```css
  height: 80px;
  align-items: center;
  max-width: 100%;
```

- [ ] **Step 8: Стили рамки и выбора в конец `src/styles.css`**

Дописать в конец файла:

```css

button.strip__chip { border: none; padding: 0; font-family: inherit; cursor: pointer; box-shadow: 0 3px 0 var(--pink); }
.strip__chip--selected { background: #c4b5fd; transform: scale(1.12); }
.strip__chip--hint { outline: 4px dashed #f59e0b; animation: pulse 0.8s ease-in-out infinite; }
.strip__chip--faded { opacity: 0.4; }
.strip__frame {
  display: flex;
  flex: none;
  align-items: center;
  gap: 6px;
  height: 68px;
  padding: 0 8px;
  border: 4px solid #c084fc;
  border-radius: 18px;
  background: #faf5ff;
}
.strip__frame--open { border-style: dashed; }
.strip__badge { font-size: 26px; font-weight: 800; color: var(--violet); }
```

- [ ] **Step 9: Проверить сборку**

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat(ui): лента — рамка повтора, выбор и подсказка неверной стрелки"
```


---

### Task 17: Пульт: 🔁 и ×2 ×3 ×4

**Files:**
- Modify: `src/ui/Controls.tsx`, `src/ui/LevelScreen.tsx`, `src/styles.css`

На уровне с `allowRepeat` среди инструментов появляется 🔁. Пока рамка открыта, вместо 🗑 и 💡 стоят ×2 ×3 ×4 (ряд не шире 1280). 💡 на лесенке, пока повтор не использован, ещё и мигает 🔁.

- [ ] **Step 1: Заменить `src/ui/Controls.tsx` целиком**

```tsx
import type { Dir } from '../core/types';
import { REPEAT_TIMES } from '../core/program';
import { ARROW } from './arrows';

interface Props {
  disabled: boolean;
  /** Стрелки выключены и когда дорожка уже дошла до замка (§3.2). */
  arrowsDisabled: boolean;
  shakeDir: Dir | null;
  /** Меняется при каждом ударе — чтобы тряска повторялась. */
  shakeId: number;
  undoPulse: boolean;
  /** На уровне есть блок 🔁 (§3.4). */
  repeatAllowed: boolean;
  /** Рамка 🔁 открыта: вместо 🗑 и 💡 — кнопки ×2 ×3 ×4. */
  repeatOpen: boolean;
  /** Мигает 🔁 — подсказка на уровне-лесенке. */
  repeatPulse: boolean;
  onDir(d: Dir): void;
  onUndo(): void;
  onClear(): void;
  onHint(): void;
  onGo(): void;
  onRepeat(): void;
  onTimes(times: number): void;
}

/** Рисованная стрелка «назад»: глифа ⟲ может не быть в шрифтах Windows. */
function UndoIcon() {
  return (
    <svg className="icon" viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M14 20 H30 a10 10 0 0 1 0 20 H20"
        fill="none"
        stroke="currentColor"
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M20 10 L10 20 L20 30" fill="none" stroke="currentColor" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const LAYOUT: { dir: Dir; label: string }[] = [
  { dir: 'left', label: 'Влево' },
  { dir: 'up', label: 'Вверх' },
  { dir: 'down', label: 'Вниз' },
  { dir: 'right', label: 'Вправо' },
];

export function Controls({
  disabled,
  arrowsDisabled,
  shakeDir,
  shakeId,
  undoPulse,
  repeatAllowed,
  repeatOpen,
  repeatPulse,
  onDir,
  onUndo,
  onClear,
  onHint,
  onGo,
  onRepeat,
  onTimes,
}: Props) {
  return (
    <div className="controls">
      <div className="controls__tools">
        <button className={undoPulse ? 'btn btn--pulse' : 'btn'} disabled={disabled} onClick={onUndo} aria-label="Назад">
          <UndoIcon />
        </button>
        {repeatOpen ? (
          REPEAT_TIMES.map((n) => (
            <button key={n} className="btn btn--times" disabled={disabled} onClick={() => onTimes(n)} aria-label={`Повторить ${n} раза`}>
              ×{n}
            </button>
          ))
        ) : (
          <>
            <button className="btn" disabled={disabled} onClick={onClear} aria-label="Очистить">
              🗑️
            </button>
            <button className="btn" disabled={disabled} onClick={onHint} aria-label="Подсказка">
              💡
            </button>
            {repeatAllowed && (
              <button className={repeatPulse ? 'btn btn--pulse' : 'btn'} disabled={disabled} onClick={onRepeat} aria-label="Повтори">
                🔁
              </button>
            )}
          </>
        )}
      </div>
      <div className="controls__arrows">
        {LAYOUT.map(({ dir, label }) => (
          <button
            key={shakeDir === dir ? `${dir}-${shakeId}` : dir}
            className={shakeDir === dir ? 'btn btn--arrow shake' : 'btn btn--arrow'}
            disabled={disabled || arrowsDisabled}
            onClick={() => onDir(dir)}
            aria-label={label}
          >
            {ARROW[dir]}
          </button>
        ))}
      </div>
      <button className="btn btn--go" disabled={disabled} onClick={onGo} aria-label="Поехали">
        ▶
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Состояние мигания 🔁 в `src/ui/LevelScreen.tsx`**

Заменить:

```tsx
  const [undoPulse, setUndoPulse] = useState(false);
```

на:

```tsx
  const [undoPulse, setUndoPulse] = useState(false);
  const [repeatPulse, setRepeatPulse] = useState(false);
```

- [ ] **Step 3: Сброс в `clearHint`**

Заменить:

```tsx
    setUndoPulse(false);
  }
```

на:

```tsx
    setUndoPulse(false);
    setRepeatPulse(false);
  }
```

- [ ] **Step 4: Подсказка на лесенке**

Заменить:

```tsx
    clearHint();
    if (level.preset) {
```

на:

```tsx
    clearHint();
    if (level.allowRepeat && !usesRepeat(editor.blocks)) setRepeatPulse(true);
    if (level.preset) {
```

- [ ] **Step 5: Свойства повтора для пульта**

Заменить:

```tsx
        undoPulse={undoPulse}
        onDir={(dir) => apply({ type: 'dir', dir })}
```

на:

```tsx
        undoPulse={undoPulse}
        repeatAllowed={!!level.allowRepeat}
        repeatOpen={editor.open}
        repeatPulse={repeatPulse}
        onDir={(dir) => apply({ type: 'dir', dir })}
```

- [ ] **Step 6: Обработчики 🔁 и ×N**

Заменить:

```tsx
        onGo={() => void go()}
      />
```

на:

```tsx
        onGo={() => void go()}
        onRepeat={() => apply({ type: 'repeat' })}
        onTimes={(times) => apply({ type: 'times', times })}
      />
```

- [ ] **Step 7: Стиль кнопок ×N в конец `src/styles.css`**

Дописать в конец файла:

```css

.btn--times { font-size: 34px; font-weight: 800; color: var(--violet); }
```

- [ ] **Step 8: Проверить сборку**

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 9: Запустить все тесты**

Run: `npm test`
Expected: PASS, 403 passed

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat(ui): пульт — блок повтора и кнопки ×2 ×3 ×4"
```


---

### Task 18: Карта по районам

**Files:**
- Modify: `src/ui/MapScreen.tsx`, `src/styles.css`

Каждый район — своя страница: та же радужная тропинка на 7 кружков (помещается в 1280×800), значок района сверху (☁️ 🍎 🌼 💎 ⭐), свой цвет неба, точки-страницы снизу, большие ◀ ▶ по бокам. Без текста, только клики. Открывается страница района с текущим уровнем; пони стоит только на ней. Номера в кружках — внутри района (1–7), открытие уровней — по глобальному порядку, как раньше.

- [ ] **Step 1: Заменить `src/ui/MapScreen.tsx` целиком**

```tsx
import { useState } from 'react';
import type { Level } from '../core/types';
import type { SaveData } from '../storage/save';
import { currentIndex, isUnlocked } from '../storage/progress';
import { Pony } from '../theme/pony/Pony';

const STEP_X = 150;
const PAD = 100;
const HEIGHT = 460;
const RAINBOW = ['#f87171', '#fbbf24', '#4ade80', '#60a5fa', '#c084fc'];
/** Значок и фон района на карте — без текста (§2). */
const DISTRICTS: { icon: string; sky: string }[] = [
  { icon: '☁️', sky: '#e0f2fe' },
  { icon: '🍎', sky: '#dcfce7' },
  { icon: '🌼', sky: '#fef9c3' },
  { icon: '💎', sky: '#ede9fe' },
  { icon: '⭐', sky: '#fce7f3' },
];

const pointFor = (i: number) => ({ x: PAD + i * STEP_X, y: HEIGHT / 2 + 40 + Math.sin(i * 1.2) * 110 });

interface Props {
  levels: readonly Level[];
  save: SaveData;
  onOpen(index: number): void;
}

/** Номера районов по порядку уровней: [1, 2, 3, 4, 5]. */
function districtsOf(levels: readonly Level[]): number[] {
  return [...new Set(levels.map((l) => l.district))];
}

export function MapScreen({ levels, save, onOpen }: Props) {
  const districts = districtsOf(levels);
  const current = currentIndex(levels, save);
  // Всё пройдено — пони стоит у последнего уровня, но ничего не мигает «текущим».
  const ponyIndex = current ?? levels.length - 1;
  const [page, setPage] = useState(() => districts.indexOf(levels[ponyIndex].district));

  const district = districts[page];
  const look = DISTRICTS[(district - 1) % DISTRICTS.length];
  // Глобальные индексы уровней этой страницы — по ним открываются уровни и считается прогресс.
  const onPage = levels.flatMap((l, i) => (l.district === district ? [i] : []));
  const points = onPage.map((_, j) => pointFor(j));
  const width = PAD * 2 + (onPage.length - 1) * STEP_X;
  const d = points.map((p, j) => `${j === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const ponyAt = onPage.indexOf(ponyIndex);

  return (
    <div className="map" style={{ background: look.sky }}>
      <button
        className="btn btn--round map__turn"
        disabled={page === 0}
        onClick={() => setPage(page - 1)}
        aria-label="Предыдущий район"
      >
        ◀
      </button>
      <div className="map__page">
        <div className="map__icon" aria-hidden="true">
          {look.icon}
        </div>
        <svg className="map__svg" viewBox={`0 0 ${width} ${HEIGHT}`}>
          {RAINBOW.map((color, i) => (
            <path
              key={color}
              d={d}
              fill="none"
              stroke={color}
              strokeWidth={10}
              strokeLinejoin="round"
              strokeLinecap="round"
              transform={`translate(0 ${(i - 2) * 10})`}
            />
          ))}
          {onPage.map((index, j) => {
            const lvl = levels[index];
            const p = points[j];
            const stars = save.levels[lvl.id] ?? 0;
            const unlocked = isUnlocked(levels, save, index);
            const cls = ['map__node', !unlocked && 'map__node--locked', index === current && 'map__node--current']
              .filter(Boolean)
              .join(' ');
            return (
              <g
                key={lvl.id}
                className={cls}
                transform={`translate(${p.x} ${p.y})`}
                onClick={() => unlocked && onOpen(index)}
                role="button"
                aria-label={`Уровень ${index + 1}`}
              >
                <circle r={46} className="map__circle" />
                <text y={14} className="map__num">
                  {unlocked ? j + 1 : '🔒'}
                </text>
                {stars > 0 && (
                  <text y={80} className="map__stars">
                    {'★'.repeat(stars)}
                  </text>
                )}
              </g>
            );
          })}
          {ponyAt >= 0 && (
            <g transform={`translate(${points[ponyAt].x - 45} ${points[ponyAt].y - 140})`} pointerEvents="none">
              <Pony size={90} mood="happy" />
            </g>
          )}
        </svg>
        <div className="map__dots" aria-hidden="true">
          {districts.map((n, i) => (
            <span key={n} className={i === page ? 'map__dot map__dot--on' : 'map__dot'} />
          ))}
        </div>
      </div>
      <button
        className="btn btn--round map__turn"
        disabled={page === districts.length - 1}
        onClick={() => setPage(page + 1)}
        aria-label="Следующий район"
      >
        ▶
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Стили карты в `src/styles.css`**

Заменить:

```css
.map { height: 100%; display: flex; align-items: center; overflow-x: auto; }
.map__svg { height: min(90vh, 560px); min-width: 100%; }
```

на:

```css
.map { height: 100%; display: flex; align-items: center; gap: 16px; padding: 16px 24px; transition: background 0.3s; }
.map__turn { flex: none; }
.map__page {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.map__icon { font-size: 64px; line-height: 1; }
.map__svg { width: 100%; max-height: calc(100% - 120px); }
.map__dots { display: flex; gap: 12px; }
.map__dot { width: 18px; height: 18px; border-radius: 50%; background: #fff; box-shadow: inset 0 0 0 3px #f472b6; }
.map__dot--on { background: #f472b6; }
```

- [ ] **Step 3: Проверить сборку**

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 4: Запустить все тесты**

Run: `npm test`
Expected: PASS, 403 passed

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(ui): карта по районам — страница на район, переключение стрелками"
```


---

### Task 19: Бэклог и ручная проверка в браузере

**Files:**
- Modify: `docs/backlog.md`

- [ ] **Step 1: Обновить `docs/backlog.md` целиком**

Закрытые планом 3 пункты убираются, незакрытые остаются.

```markdown
# Бэклог

Замечания ревью, отложенные до следующих планов.

## План 2 (пони-питомец)
- Сохранение: добавить `pet` и `settings` без сброса прогресса (опциональные поля при version 1 или миграция v1→v2). Сейчас неизвестная версия = чистый старт.

## Сделано в плане 3
- Числа словами в нужном роде, протяжный звук в `firstSound`, звёзды для 🔁, тесты картинок и «Ы не в первом звуке».
- Солвер на полях 7×5: каждый уровень решается в бюджете быстрее 50 мс (тест контента), так что «подсказка убери всё / 3 звезды при исчерпании бюджета» на реальных уровнях не возникает.

## Осталось от плана 3
- Салют и «рюкзачок» с подобранными предметами (спека §3.3). Живой значок задания частично закрывает «рюкзачок».
- Подсказка 💡 на лесенке не предлагает конкретный узор для 🔁 — только мигает кнопкой.

## Мелочи интерфейса
- Нажатие на закрытый уровень на карте: покачивание и «бум».
- Кнопка «Карта» активна во время прогона (сейчас это выход для родителя).
- Экраны уже 950 px: ряд кнопок не помещается.
- Если русский голос загрузился позже 1,5 с, игра до перезагрузки остаётся без речи.

## Идеи из исследования конкурентов (2026-11-30), не взяты в планы 3–4
- «Где остановится пони?» — показана программа, ребёнок выбирает одну из трёх клеток (Code Karts/Cubetto).
- Цветные клетки-условия: на оранжевой клетке пони сам поворачивает (codeSpark, Code.org).
- «Где больше?» — две дорожки с разным числом яблок; «иди только по кругам» (фигуры).
- Функция-«рюкзак» как у Cubetto (развитие 🔁).
- Адаптивность: после двух ошибок задание проще; отчёт родителю об освоенных буквах; наклейки за навык.
- Прописи мышью: пони идёт по контуру буквы, ребёнок кликает точки по порядку.
```

- [ ] **Step 2: Запустить dev-сервер и пройти чек-лист**

Запуск: preview-сервер `pony-abc` из `.claude/launch.json` (порт 5180), открыть `http://localhost:5180`. Чтобы не проходить уровни подряд, открыть всё из консоли браузера и перезагрузить страницу:

```js
localStorage.setItem('pony-abc/save', JSON.stringify({ version: 1, levels: Object.fromEntries(
  ['d1','d2','d3','d4','d5'].flatMap((d) => [1,2,3,4,5,6,7].map((n) => [`${d}-${n}`, 1])).slice(0, 34)) }));
```

(открыты все 35 уровней, последний — текущий). Чек-лист — каждый пункт скриншотом или чтением страницы, окно 1280×800:

1. **Карта.** Открывается страница района 5 (⭐, розовое небо), пони у 7-го кружка, он пульсирует. ◀ листает к районам 4…1 — у каждого свой значок и цвет, 7 кружков, всё помещается без прокрутки; на районе 1 ◀ неактивна, на районе 5 — ▶. Текста нет.
2. **Яблочки (d2-1, d2-4, d3-5).** Голос: «Собери два яблочка!» / «…три яблочка!» / «…пять яблочек!». В значке пустые корзинки 🧺. Во время прогона каждая подобранная 🍎 заполняет корзинку, голос считает «Одно! Два! …». Лишнее яблоко → «У нас три яблочка, а нужно два.»
3. **Ключ и ворота (d2-5).** На замке решётка с замочком, в значке 🔒. Дорожка прямо к замку без ключа → «Ворота закрыты. Найди ключик!», пони грустит, дорожка остаётся. Через ключ → в момент подбора решётка исчезает, 🔒 → 🔓, победа. 💡 на пустой дорожке ведёт к ключу. Нажатие на ключ при строительстве → «Ключик! Он открывает ворота.»
4. **Узор (d2-6, d4-3).** Голос: «Продолжи узор: красный, синий, красный… Что дальше?». В значке три цветных кружка и «?». Неверный цветочек → клеточка краснеет, в конце «Узор не получился…». Верный порядок → «?» заполняется цветом, победа.
5. **Первый звук (d3-1, d3-4).** Голос говорит «на звук Ссс» / «Шшш», а не «эс»/«ша». Чужая картинка → «Солнце начинается на звук Ссс. А нам нужен звук Шшш.» Клеточка в значке показывает подобранную картинку.
6. **Слово (d4-4 МАМА, d4-7 ЛУНА, d5-6 ТОРТ).** В значке бледные буквы слова; при подборе клеточки по очереди становятся яркими, неверная буква — красная.
7. **Почини дорожку (d3-3).** Сразу видна заготовка в ленте, пони-дорожка обрывается у дерева, стрелки после сломанной — бледные и не нажимаются. Голос: «Дорожка сломалась! Найди неверную стрелку и почини её. Построй дорожку до замка!». 💡 → вторая стрелка в ленте мигает. Нажать её (выделяется) → ⬆ на пульте → стрелка заменена, дорожка дорисовалась до замка → ▶ → 3 звезды. «Ещё раз» → заменить вторую стрелку на ⬇ → хвост обрезан, «бум». 🗑 → заготовка вернулась.
8. **Почини дорожку (d3-6).** Заготовка уводит к букве Ш и в край; ▶ → пони идёт, «бум» в конце, «Дорожка закончилась…». Починка второй стрелки (⬆) → победа, 3 звезды. «Ещё раз»: ⟲ (убрать последнюю ➡), вторая стрелка → ⬆, ➡ → победа за три правки, 2 звезды.
9. **Повтор (d5-1).** На пульте есть 🔁. 🔁 → в ленте пунктирная рамка с «×?», вместо 🗑 и 💡 — ×2 ×3 ×4. ⬆ ➡ → в рамке две стрелки, на поле нарисован первый проход. ×4 → рамка сплошная, бейдж «×4», лесенка до предпоследней клетки; ➡ → дорожка дошла до замка. ▶ → во время прогона подсвечивается стрелка внутри рамки. 3 звезды.
10. **Повтор: ошибки.** На d5-1: 🔁 ⬆ ⬆ ×3 → «бум», рамка остаётся открытой; ⟲ дважды → рамка исчезла. Четвёртая стрелка в узор → «бум». Пройти d5-1 только стрелками → максимум 2 звезды; 💡 при этом мигает 🔁.
11. **Картинки азбуки.** На полянках районов 2–5 видны сыр, эскимо, мяч, солнце, хомяк, шар, луна, нота, рыба, кот, торт, игла; нажатие на полянку буквы — «М — мяч. Ммм».
12. **Без регрессий.** Уровни района 1 проходятся как раньше; ⟲ и 🗑 работают; звёзды и открытые уровни сохраняются после перезагрузки.
13. В консоли браузера нет ошибок и предупреждений React.

- [ ] **Step 3: Исправить найденное и закоммитить**

```bash
git add -A
git commit -m "docs: бэклог после плана 3; правки по ручной проверке"
```
