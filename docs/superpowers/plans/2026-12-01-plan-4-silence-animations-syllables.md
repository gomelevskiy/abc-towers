# «Радужная тропинка». План 4: тишина, анимации эмоций, слоги

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Игра без звука: убрать речь, звуки Web Audio, 🔊 на значке и весь код, который жил только ради голоса. Каждое событие, которое раньше звучало, показать анимацией эмоций: салют и прыжки пони на победе, полёт подобранного предмета в клеточку значка, звёздочка удара, облачко «пуф» у тупика, грустная пони со слезинкой, мигающая клеточка «что не так», тряска ворот, подпрыгивание полянки, мигание ▶. Добавить район 6 «Слоговая поляна» (7 уровней): слияние протяжной согласной с гласной в слог и слова из плашек-складов — тоже без голоса.

**Architecture:** «Что показать» решают чистые функции в новой папке `src/ui/fx/` под тестами: `cues.ts` (в какую клеточку значка летит предмет, какая клеточка мигает у замка, когда буквы сливаются в слог), `impact.ts` (где вспыхивает звёздочка удара), `burst.ts` (разлёт конфетти), `geometry.ts` (центры клетки поля и клеточки значка на экране). Компоненты только рисуют: `Confetti`, `FlyLayer`, хук `useFlash` для коротких вспышек; спрайты эффектов — `theme/pony/Effects.tsx`, плашка — `theme/pony/Plate.tsx`. Ядро получает задания `syllable` и `readWord` и предмет-плашку `syllable`; решатель ищет как раньше, новые задания описаны в `tasks.ts` и `need.ts`. Район 6 проверяется тем же тестом контента плюс правилами слогов.

**Tech Stack:** React 19, Vite 6, TypeScript 5.7, Vitest 3. Без новых зависимостей; анимации — CSS keyframes и inline SVG.

Спецификация: `docs/superpowers/specs/2026-11-18-pony-abc-design.md` (обновлена 2026-12-01: §2, §3.1–3.3, §3.5, §4, §4.1–4.5, §5, §8–§12). Образец формата — план 3.

**Дорожная карта планов** (каждый заканчивается работающей игрой):
1. ~~Ядро, район 1, карта, уровень, сохранение~~ — сделан, в `main`.
2. Пони-питомец — выбор яйца, 5 этапов роста, энергия, корзинка, домик.
3. ~~Районы 2–5, картинки азбуки, ключ и ворота, «почини дорожку», «продолжи узор», 🔁, живой значок задания~~ — сделан, в `main`.
4. **Этот план** — тишина (без голоса и звуков), анимации эмоций, район 6 «Слоговая поляна».
5. Родительское меню — таймер сессии, «открыть все уровни», «сбросить прогресс». Без настроек голоса и звука.

Планы 2 и 4 независимы: план 4 не трогает сохранение (`SaveData` остаётся версии 1, уровни `d6-*` просто добавляются в конец).

Все команды выполняются из корня проекта `~/Downloads/pony-abc` (`cd /Users/agomelevskiy/Downloads/pony-abc && …`). Начальное состояние: планы 1 и 3 в `main`, `npm test` — 530 тестов зелёные. Работа — в ветке `feat/plan-4` от `main`.

---

## Решения этого плана

**Тишина (§2).** Удаляются целиком `src/audio/` (речь `speaker.ts` и звуки `sfx.ts` с тестами), `src/ui/services.ts`, `src/content/phrases.ts` и `src/content/numbers.ts` с тестами — их использовал только голос. Из азбуки уходят голосовые варианты `voice`; слово-название `word` остаётся (это подпись картинки: родитель называет «А — арбуз»). Значок задания становится `<div>`: повторять задание вслух больше некому, 🔊 исчезает. Тайминги, которые ждали голос (`COUNT_TAIL_MS`, `BUMP_SAD_GAP_MS`, `sadPause`), убраны; остаётся видимая пауза грусти `SAD_MS = 1500`. Ход игры не меняется.

**Вспышка.** Каждая анимация-реакция — «вспышка»: `useFlash(ms)` хранит значение и счётчик `n`; элемент с `key={n}` перемонтируется, и CSS-анимация идёт заново при каждом событии; через `ms` вспышка гаснет сама.

**Удар (§3.2).** Вместо «бум»: трясётся нажатая кнопка (`buttonOf`: стрелка, 🔁 или ×N) и у края конца дорожки вспыхивает мультяшная звёздочка. `impactOf(level, before, action)` выбирает место: для стрелки — сторона, в которую нажали; для ×N — первый шаг повтора, который не проходит; для замены с обрезкой хвоста («почини») — где упирается новая дорожка; для остального — центр клетки конца дорожки.

**Исходы прогона (§3.3).** Тупик — пони грустит (ушко опущено, слезинка), над концом дорожки облачко «пуф». Сломанная стрелка «почини дорожку» — пони вздрагивает (как раньше) и у края клетки вспыхивает звёздочка в сторону сломанной стрелки; после прогона эта стрелка мигает в ленте (как раньше). Задание не выполнено — пони грустит, а `blame(task, got, reason)` выбирает клеточку значка, которая мигает: замочек — нет ключа; пустой слот — «тут не хватает»; первый неверный слот или первая красная лишняя клеточка (через `overflow()` из `src/ui/badge.ts`) — «это не то». Без ключа ещё и трясётся решётка ворот; решётка теперь рисуется поверх пони — пони упирается в неё, и тряску видно.

**Победа.** Новая фаза `won`: 1,2 с салют и конфетти на весь экран, пони прыгает (`mood = 'win'`); потом `done` — карточка, звёзды прилетают по одной (задержка 0,4 с). Конфетти — `burst()`: кусочки во все стороны от центра, три маленьких салюта сверху, `pointer-events: none`.

**Подбор (§4).** Пони ждёт на клетке `FLY_MS = 450` мс, пока предмет со звёздочками летит в свою клеточку значка; по прилёте клеточка заполняется и «пружинит». Куда лететь — `badgeTarget()`: слот по порядку, лишнее — в конец значка (там появится красная клеточка), ключ — к замочку, ненужное заданию — искрится на месте. Координаты: `getBoundingClientRect()` поля (клетка — `cellCenter`) и клеточки значка по атрибуту `data-target`. Это заменяет и голосовой счёт яблочек, и «рюкзачок» из бэклога.

**Полянка (§3.1).** Нажатие на любой предмет на поле — он подпрыгивает, у полянки следом подскакивают буква и картинка. Какой предмет нажат — состояние внутри `Board`.

**Подсказка (§3.5).** Если дорожка уже правильная, 💡 мигает кнопкой ▶ (раньше говорила «Нажми зелёную кнопку»).

**Меньше движения.** Один блок `@media (prefers-reduced-motion: reduce)` в конце `styles.css`, каждая задача дописывает туда свои правила: полёты → затухание на месте, прыжки → маленький hop или мигание прозрачностью, тряска → 2 px, конфетти → неподвижная россыпь, которая гаснет.

**Слоги (§4.5).** Новый тип задания `{ type: 'syllable', syllable }`, а не флаг у `buildWord`: ядро проверяет его как слово (общая `letterSequence()` и причина `wrongWord`), а интерфейс показывает плашку и слияние. `{ type: 'readWord', syllables }` — плашки `{ kind: 'syllable' }` ровно по порядку, другие предметы не мешают, причина `wrongSyllables`. Картинку слова знает контент (`words.ts`), ядро о картинках не знает. Решатель не меняется: `need()` для слога — как для слова, для `readWord` — цепочка плашек `sequenceBound`.

**Слияние.** `mergesInto(task, before, item)` — гласная, которая завершает правильный слог. Согласная летит в свою клеточку как обычная буква; на гласной обе буквы съезжаются в плашку прямо на её клетке, плашка вспыхивает искрами и летит на значок (`MERGE_MS = 900`), значок показывает одну плашку вместо двух клеточек. На победе `readWord` плашки на значке съезжаются в слово под картинкой (`merged`). Цвет плашки — по гласной, как у кубиков Зайцева.

**Правила контента района 6.** `isSyllable()` — протяжная согласная М Н Л Р С Ш Х и гласная А У О Ы Э И; на слоговой поляне буквы на поле — только такие; у слова из плашек есть картинка; все буквы — из азбуки (районы 1–5: неизвестная буква роняет `letterInfo`). Все правила плана 3 (решается в бюджете за 50 мс, кратчайшее ≤ 10 шагов, предметы достижимы, без наложений) действуют и тут.

**Карта.** Шестая страница: значок 🧩, небо `#ffedd5`. Открытие по порядку продолжается после d5-7 само (оно по индексу уровня), сохранение совместимо.

**Спорные места, решённые здесь:**
- **РЫ-БА → ЛИ-СА.** Буквы Б нет в азбуке, и она взрывная — это нарушает правила «только протяжные» и «буквы районов 1–5», которые проверяет тест. Последний уровень — ЛИ-СА (Л, И, С, А из азбуки; новая картинка лисы) с лишней плашкой ЛУ.
- **«Плашка летит на значок».** Согласная сначала летит в первую клеточку, как любая буква; слияние происходит на клетке гласной, и на значок летит уже плашка.
- **«Под картинкой».** На значке `readWord` картинка сверху, плашки под ней; значок выше на ~30 px, но поле 1280×800 помещается без прокрутки (проверено на всех уровнях района 6).
- **Карточка звёзд** появляется через 1,2 с после прихода в замок (раньше — сразу), чтобы ребёнок увидел салют и прыжки.
- **`numbers.ts`** удалён: числа словами нужны были только голосу. **`alphabet.word`** оставлен — им подписаны картинки азбуки.
- Файл конфетти назван `burst.ts`, а не `confetti.ts`: на macOS он столкнулся бы с `Confetti.tsx` по регистру (TS1149).

**Не входит:** питомец (план 2), родительское меню и таймер (план 5), подсказка конкретного узора 🔁 (бэклог).

---

## Структура файлов этого плана

```
src/
  audio/                УДАЛЁН (speaker.ts, sfx.ts, speaker.test.ts)
  core/
    types.ts            + предмет syllable (плашка), задания syllable и readWord
    tasks.ts            + letterSequence, syllablesOf, причина wrongSyllables
    need.ts             + слог как слово, readWord — цепочка плашек
  content/
    phrases.ts, numbers.ts (+ тесты)   УДАЛЕНЫ
    alphabet.ts         − voice; + PictureId mama, fox
    syllables.ts        НОВЫЙ: протяжные согласные, гласные, isSyllable
    words.ts            НОВЫЙ: картинки слов из плашек
    levels/district6.ts НОВЫЙ: 7 уровней «Слоговой поляны»
    levels/index.ts, levels/levels.test.ts   42 уровня и правила слогов
  theme/pony/
    Effects.tsx         НОВЫЙ: звёздочка удара, облачко «пуф»
    Plate.tsx           НОВЫЙ: плашка-склад и её цвет
    Pony.tsx            ушко, слезинка, настроение win
    Glade.tsx           буква и картинка подпрыгивают отдельно
    pictures.tsx        + мама, лиса
  ui/
    services.ts         УДАЛЁН
    fx/
      useFlash.ts       НОВЫЙ: вспышка-анимация
      cues.ts           НОВЫЙ: badgeTarget, blame, mergesInto, targetKey
      impact.ts         НОВЫЙ: impactOf — где звёздочка удара
      burst.ts          НОВЫЙ: разлёт конфетти и салюта
      geometry.ts       НОВЫЙ: центр клетки поля и клеточки значка на экране
      Confetti.tsx      НОВЫЙ: салют на весь экран
      FlyLayer.tsx      НОВЫЙ: полёт предмета и слияние слога
    ItemIcon.tsx        НОВЫЙ: значок предмета (из TaskBadge), картинка, плашка
    badge.ts            + слог и слово из плашек
    Board.tsx           звёздочка, «пуф», решётка поверх пони, подпрыгивание, плашки
    Controls.tsx        тряска любой кнопки, мигание ▶
    TaskBadge.tsx       без 🔊; data-target, мигание, слог и слово из плашек
    ResultOverlay.tsx   звёзды по одной
    LevelScreen.tsx     без голоса; все вспышки, полёты, фаза won
    MapScreen.tsx       шестая страница
  styles.css
docs/backlog.md
```

Тесты рядом с кодом. Ядро (`src/core`) не импортирует React; чистые функции `src/ui/fx/` (`cues`, `impact`, `burst`, `geometry`) — тоже, React нужен только хуку `useFlash` и компонентам.

---

## Часть 1. Тишина и анимации эмоций

После каждой задачи части 1 игра полностью играбельна: тесты и сборка зелёные.

---

### Task 1: Тишина — убрать голос и звуки

**Files:**
- Delete: `src/audio/speaker.ts`, `src/audio/speaker.test.ts`, `src/audio/sfx.ts`, `src/ui/services.ts`, `src/content/phrases.ts`, `src/content/phrases.test.ts`, `src/content/numbers.ts`, `src/content/numbers.test.ts`
- Modify: `src/content/alphabet.ts`, `src/content/alphabet.test.ts`, `src/ui/LevelScreen.tsx`, `src/ui/TaskBadge.tsx`, `src/ui/Board.tsx`, `src/styles.css`

Спека §2, §4.1: звука нет совсем. Задание вслух читает родитель, значок задания — его подсказка. Удаляем всё, что жило только ради голоса; ход игры (строим → ▶ → исход) остаётся прежним. Анимации появятся в следующих задачах, здесь — только тишина.

- [ ] **Step 1: Удалить модули голоса и звуков**

```bash
git rm -q src/audio/speaker.ts src/audio/speaker.test.ts src/audio/sfx.ts src/ui/services.ts \
  src/content/phrases.ts src/content/phrases.test.ts src/content/numbers.ts src/content/numbers.test.ts
```

- [ ] **Step 2: Тест азбуки — без голосовых вариантов**

В `src/content/alphabet.test.ts`:

Заменить:

```ts
  });

  it('has non-empty lowercase voice variants and a word for every letter', () => {
    for (const l of ALPHABET) {
      expect(l.voice.length).toBeGreaterThan(0);
      for (const v of l.voice) expect(v).toBe(v.toLowerCase());
      expect(l.word.length).toBeGreaterThan(0);
    }
  });
```

на:

```ts
  });

  it('has a lowercase picture word for every letter', () => {
    for (const l of ALPHABET) {
      expect(l.word.length).toBeGreaterThan(0);
      expect(l.word).toBe(l.word.toLowerCase());
    }
  });
```

- [ ] **Step 3: Заменить `src/content/alphabet.ts` целиком (без `voice`)**

```ts
export type PictureId =
  | 'watermelon' | 'duck' | 'cloud' | 'cheese' | 'eskimo'
  | 'ball' | 'sun' | 'hamster' | 'balloon' | 'moon'
  | 'note' | 'fish' | 'cat' | 'cake' | 'needle';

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
```

- [ ] **Step 4: Значок задания без 🔊 — в `src/ui/TaskBadge.tsx`**

Заменить:

```tsx
  /** Подобранное во время прогона — клеточки заполняются по ходу (§4). */
  got: readonly Item[];
  onSpeak(): void;
}

export function TaskBadge({ task, locked, got, onSpeak }: Props) {
  return (
    <button className="task" onClick={onSpeak} aria-label="Повторить задание">
      {locked && <span className="task__lock">{hasKey(got) ? '🔓' : '🔒'}</span>}
      <TaskIcon task={task} got={got} />
```

на:

```tsx
  /** Подобранное во время прогона — клеточки заполняются по ходу (§4). */
  got: readonly Item[];
}

/** Задание над полем — только картинками: вслух его читает родитель (§2). */
export function TaskBadge({ task, locked, got }: Props) {
  return (
    <div className="task" aria-label="Задание">
      {locked && <span className="task__lock">{hasKey(got) ? '🔓' : '🔒'}</span>}
      <TaskIcon task={task} got={got} />
```

Заменить:

```tsx
        </Slot>
      ))}
      <span>🔊</span>
    </button>
  );
}
```

на:

```tsx
        </Slot>
      ))}
    </div>
  );
}
```

- [ ] **Step 5: Полянки больше не озвучиваются — в `src/ui/Board.tsx`**

Нажатие на предмет вернётся в Task 8 как подпрыгивание.

Заменить:

```tsx
  /** Растёт при каждом ударе о сломанную стрелку; 0 — удара не было. */
  bumpId?: number;
  onItemTap(item: Item): void;
}
```

на:

```tsx
  /** Растёт при каждом ударе о сломанную стрелку; 0 — удара не было. */
  bumpId?: number;
}
```

Заменить:

```tsx
}

export function Board({ level, cells, ponyAt, picked, hintCell, mood, bumpId = 0, onItemTap }: Props) {
  const w = level.cols * CELL;
  const h = level.rows * CELL;
```

на:

```tsx
}

export function Board({ level, cells, ponyAt, picked, hintCell, mood, bumpId = 0 }: Props) {
  const w = level.cols * CELL;
  const h = level.rows * CELL;
```

Заменить:

```tsx
        .filter((it) => !picked.has(key(it.at)))
        .map((it) => (
          <g key={key(it.at)} className="board__item" transform={place(it.at)} onClick={() => onItemTap(it)}>
            <ItemSprite item={it} />
          </g>
```

на:

```tsx
        .filter((it) => !picked.has(key(it.at)))
        .map((it) => (
          <g key={key(it.at)} transform={place(it.at)}>
            <ItemSprite item={it} />
          </g>
```

В `src/styles.css`:

Заменить:

```css
  height: calc(var(--cell) * var(--rows));
}
.board__item { cursor: pointer; }
.board__pony { transition: transform 0.45s ease-in-out; }
.board__hint { fill: none; stroke: #f59e0b; stroke-width: 6; stroke-dasharray: 12 10; }
```

на:

```css
  height: calc(var(--cell) * var(--rows));
}
.board__pony { transition: transform 0.45s ease-in-out; }
.board__hint { fill: none; stroke: #f59e0b; stroke-width: 6; stroke-dasharray: 12 10; }
```

- [ ] **Step 6: Заменить `src/ui/LevelScreen.tsx` целиком**

Без `speaker`, `sfx` и фраз. Подбор — короткая пауза `PICKUP_MS` (в Task 7 её заменит полёт), грусть — `SAD_MS`.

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
import { validLength, wrongArrow } from '../core/fix';
import { edit, editorDirs, initEditor, type EditAction, type EditorState } from '../core/editor';
import type { PonyMood } from '../theme/pony/Pony';
import { Board } from './Board';
import { Controls } from './Controls';
import { ProgramStrip } from './ProgramStrip';
import { ResultOverlay } from './ResultOverlay';
import { TaskBadge } from './TaskBadge';

const STEP_MS = 500;
const PICKUP_MS = 200;
/** Сколько пони грустит после неудачи, прежде чем дорожку снова можно править. */
const SAD_MS = 1500;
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
  const [hintArrow, setHintArrow] = useState<number | null>(null);
  const [undoPulse, setUndoPulse] = useState(false);
  const [repeatPulse, setRepeatPulse] = useState(false);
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
  /** Растёт при каждом ударе пони о сломанную стрелку — пони вздрагивает. */
  const [ponyBump, setPonyBump] = useState(0);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(shakeTimer.current);
    };
  }, [level]);

  function clearHint() {
    setHintCell(null);
    setHintArrow(null);
    setUndoPulse(false);
    setRepeatPulse(false);
  }

  function bump(d: Dir | null) {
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
  }

  function showHint() {
    if (phase !== 'build') return;
    clearHint();
    if (level.allowRepeat && !usesRepeat(editor.blocks)) setRepeatPulse(true);
    if (level.preset) {
      const wrong = wrongArrow(level, dirs);
      if (wrong !== null) {
        // 💡 сразу выбирает неверную стрелку: остаётся нажать верное направление на пульте.
        setHintArrow(wrong);
        const r = edit(level, { ...editor, selected: null }, { type: 'select', index: wrong });
        if (!r.bump) setEditor(r.state);
        return;
      }
    }
    const h = hint(level, validDirs);
    if (h.kind === 'step') {
      setHintCell(move(cells[cells.length - 1], h.dir));
    } else if (h.kind === 'undo') {
      // Подсвечиваем первую клетку, которую надо убрать, и мигаем кнопкой «Назад».
      setHintCell(h.remove > 0 ? h.cell : null);
      setUndoPulse(true);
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

  async function go() {
    if (phase !== 'build') return;
    clearHint();
    setPhase('running');
    setMood('idle');
    const events = run(level, validDirs);
    for (const e of events) {
      if (!alive.current) return;
      if (e.type === 'step') {
        setPonyAt(e.at);
        setActiveStep(e.index);
        await wait(STEP_MS);
      } else if (e.type === 'pickup') {
        setPicked((p) => new Set(p).add(key(e.item.at)));
        setGot((g) => [...g, e.item]);
        await wait(PICKUP_MS);
      }
    }
    if (!alive.current) return;

    const last = events[events.length - 1];
    if (last.type === 'deadEnd') {
      // Сломанная стрелка «почини дорожку»: пони упирается в дерево или край — вздрагивает.
      const broken = valid < dirs.length;
      setMood('sad');
      if (broken) setPonyBump((n) => n + 1);
      await wait(SAD_MS);
      if (!alive.current) return;
      resetRun();
      // После прогона сломанная стрелка мигает в ленте.
      if (broken) setHintArrow(valid);
      return;
    }

    const verdict = checkLevel(level, collected(events));
    if (!verdict.ok) {
      setMood('sad');
      await wait(SAD_MS);
      if (alive.current) resetRun();
      return;
    }

    const earned = level.preset
      ? fixStars(editor.edits)
      : starsFor(validDirs.length, shortest, level.allowRepeat ? { usedRepeat: usesRepeat(editor.blocks) } : undefined);
    setMood('happy');
    setStars(earned);
    setPhase('done');
    onComplete(earned);
  }

  return (
    <div className="level">
      <header className="level__top">
        <button className="btn btn--round" onClick={onMap} aria-label="Карта">
          🗺️
        </button>
        <TaskBadge task={level.task} locked={!!level.locked} got={got} />
      </header>
      <div className="level__field" style={{ '--cols': level.cols, '--rows': level.rows } as CSSProperties}>
        <Board
          level={level}
          cells={cells}
          ponyAt={ponyAt}
          picked={picked}
          hintCell={hintCell}
          mood={mood}
          bumpId={ponyBump}
        />
      </div>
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
      <Controls
        disabled={phase !== 'build'}
        arrowsDisabled={editor.selected === null && isComplete(level, validDirs)}
        shakeDir={shake?.dir ?? null}
        shakeId={shake?.n ?? 0}
        undoPulse={undoPulse}
        repeatAllowed={!!level.allowRepeat}
        repeatOpen={editor.open}
        repeatPulse={repeatPulse}
        onDir={(dir) => apply({ type: 'dir', dir })}
        onUndo={() => apply({ type: 'undo' })}
        onClear={() => apply({ type: 'clear' })}
        onHint={showHint}
        onGo={() => void go()}
        onRepeat={() => apply({ type: 'repeat' })}
        onTimes={(times) => apply({ type: 'times', times })}
      />
      {phase === 'done' && (
        <ResultOverlay stars={stars} hasNext={hasNext} onNext={onNext} onReplay={onReplay} onMap={onMap} />
      )}
    </div>
  );
}
```

- [ ] **Step 7: Проверить, что от звука ничего не осталось**

Run: `grep -rnE "speaker|sfx|phrases|numbers|speechSynthesis|AudioContext|voice" src`
Expected: пусто (код выхода 1)

- [ ] **Step 8: Типы, тесты, сборка**

Run: `npx tsc --noEmit && npm test`
Expected: PASS, 506 passed (17 файлов; ушли тесты речи, фраз и чисел)

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: игра без звука — убраны речь, звуки и фразы"
```

---

### Task 2: Клеточки значка для анимаций — куда летит предмет и что мигает

**Files:**
- Create: `src/ui/fx/cues.ts`, `src/ui/fx/cues.test.ts`

Чистые функции, на которых держатся две анимации: полёт подобранного предмета (Task 7) и мигание клеточки «что не так» у замка (Task 5). Клеточку значка называет `targetKey()` — это значение атрибута `data-target`. Лишние клеточки — те же, что рисует `overflow()` из `src/ui/badge.ts`.

- [ ] **Step 1: Написать падающий тест `src/ui/fx/cues.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { badgeTarget, blame, targetKey } from './cues';
import type { Item } from '../../core/types';

const at = { x: 0, y: 0 };
const apple: Item = { kind: 'apple', at };
const key: Item = { kind: 'key', at };
const letter = (l: string): Item => ({ kind: 'letter', at, letter: l });
const picture = (l: string): Item => ({ kind: 'picture', at, letter: l });
const flower = (color: 'red' | 'blue'): Item => ({ kind: 'flower', at, color });

describe('badgeTarget: where a picked item flies', () => {
  it('fills word slots in order, then extra cells', () => {
    const task = { type: 'buildWord', word: 'КОТ' } as const;
    expect(badgeTarget(task, [], letter('К'))).toEqual({ kind: 'slot', index: 0 });
    expect(badgeTarget(task, [letter('К')], letter('И'))).toEqual({ kind: 'slot', index: 1 });
    expect(badgeTarget(task, ['К', 'О', 'Т'].map(letter), letter('И'))).toEqual({ kind: 'extra', index: 0 });
  });

  it('puts the first letter or picture into the only slot, the rest into extras', () => {
    expect(badgeTarget({ type: 'deliverLetter', letter: 'А' }, [], letter('О'))).toEqual({ kind: 'slot', index: 0 });
    expect(badgeTarget({ type: 'deliverLetter', letter: 'А' }, [letter('А')], letter('О'))).toEqual({ kind: 'extra', index: 0 });
    expect(badgeTarget({ type: 'firstSound', letter: 'С' }, [picture('С')], picture('Ш'))).toEqual({ kind: 'extra', index: 0 });
  });

  it('counts apples and flowers into baskets and pattern cells', () => {
    expect(badgeTarget({ type: 'countApples', count: 2 }, [apple], apple)).toEqual({ kind: 'slot', index: 1 });
    expect(badgeTarget({ type: 'countApples', count: 2 }, [apple, apple], apple)).toEqual({ kind: 'extra', index: 0 });
    expect(badgeTarget({ type: 'pattern', colors: ['red', 'blue', 'red'] }, [flower('red')], flower('red'))).toEqual({
      kind: 'slot',
      index: 1,
    });
  });

  it('sends the key to the padlock', () => {
    expect(badgeTarget({ type: 'reach' }, [], key)).toEqual({ kind: 'lock' });
  });

  it('ignores items the task does not care about', () => {
    expect(badgeTarget({ type: 'reach' }, [], letter('А'))).toBeNull();
    expect(badgeTarget({ type: 'countApples', count: 1 }, [], letter('А'))).toBeNull();
  });
});

describe('blame: which badge cell blinks at the castle', () => {
  it('blinks the padlock when the gate is closed', () => {
    expect(blame({ type: 'reach' }, [], { kind: 'locked' })).toEqual({ kind: 'lock' });
  });

  it('blinks the empty slot when the letter or picture is missing', () => {
    expect(blame({ type: 'deliverLetter', letter: 'А' }, [], { kind: 'missingLetter', want: 'А' })).toEqual({
      kind: 'slot',
      index: 0,
    });
    expect(blame({ type: 'firstSound', letter: 'С' }, [], { kind: 'missingPicture', want: 'С' })).toEqual({
      kind: 'slot',
      index: 0,
    });
  });

  it('blinks the wrong letter: in the slot or in the extra cells', () => {
    const task = { type: 'deliverLetter', letter: 'А' } as const;
    expect(blame(task, [letter('О')], { kind: 'wrongLetter', got: 'О', want: 'А' })).toEqual({ kind: 'slot', index: 0 });
    expect(blame(task, [letter('А'), letter('А'), letter('О')], { kind: 'wrongLetter', got: 'О', want: 'А' })).toEqual({
      kind: 'extra',
      index: 1,
    });
  });

  it('blinks the first wrong or empty cell of a word', () => {
    const task = { type: 'buildWord', word: 'КОТ' } as const;
    const reason = (got: string) => ({ kind: 'wrongWord', got, want: 'КОТ' }) as const;
    expect(blame(task, ['К', 'И'].map(letter), reason('КИ'))).toEqual({ kind: 'slot', index: 1 });
    expect(blame(task, ['К', 'О'].map(letter), reason('КО'))).toEqual({ kind: 'slot', index: 2 });
    expect(blame(task, ['К', 'О', 'Т', 'И'].map(letter), reason('КОТИ'))).toEqual({ kind: 'extra', index: 0 });
  });

  it('blinks the first empty basket or the first extra apple', () => {
    const task = { type: 'countApples', count: 3 } as const;
    expect(blame(task, [apple], { kind: 'wrongCount', got: 1, want: 3 })).toEqual({ kind: 'slot', index: 1 });
    expect(blame({ ...task, count: 2 }, [apple, apple, apple], { kind: 'wrongCount', got: 3, want: 2 })).toEqual({
      kind: 'extra',
      index: 0,
    });
  });

  it('blinks the first broken cell of a pattern', () => {
    const colors: ('red' | 'blue')[] = ['red', 'blue', 'red'];
    const task = { type: 'pattern', colors } as const;
    const reason = { kind: 'wrongPattern', want: colors } as const;
    expect(blame(task, [flower('red'), flower('red')], reason)).toEqual({ kind: 'slot', index: 1 });
    expect(blame(task, [flower('red'), flower('blue')], reason)).toEqual({ kind: 'slot', index: 2 });
  });
});

describe('targetKey', () => {
  it('names badge cells for data attributes', () => {
    expect(targetKey({ kind: 'slot', index: 2 })).toBe('slot-2');
    expect(targetKey({ kind: 'extra', index: 0 })).toBe('extra-0');
    expect(targetKey({ kind: 'lock' })).toBe('lock');
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/ui/fx/cues.test.ts`
Expected: FAIL — `Error: Cannot find module './cues' imported from '…/src/ui/fx/cues.test.ts'`

- [ ] **Step 3: Реализовать `src/ui/fx/cues.ts`**

```ts
import type { Item, Task } from '../../core/types';
import { colorsOf, type Reason } from '../../core/tasks';
import { overflow } from '../badge';

/** Клеточка значка задания, к которой обращена анимация: слот задания, лишняя клеточка или замочек. */
export type Target = { kind: 'slot'; index: number } | { kind: 'extra'; index: number } | { kind: 'lock' };

/** Имя клеточки для data-target на значке. */
export const targetKey = (t: Target): string => (t.kind === 'lock' ? 'lock' : `${t.kind}-${t.index}`);

/** Какие предметы задание раскладывает по слотам значка и сколько слотов. */
function slotsOf(task: Task): { kind: Item['kind']; count: number } | null {
  switch (task.type) {
    case 'reach':
      return null;
    case 'deliverLetter':
      return { kind: 'letter', count: 1 };
    case 'firstSound':
      return { kind: 'picture', count: 1 };
    case 'buildWord':
      return { kind: 'letter', count: task.word.length };
    case 'countApples':
      return { kind: 'apple', count: task.count };
    case 'pattern':
      return { kind: 'flower', count: task.colors.length };
  }
}

/**
 * Куда на значке летит только что подобранный предмет (before — подобранное до него).
 * null — значку предмет не нужен: он просто исчезает с искрами.
 */
export function badgeTarget(task: Task, before: readonly Item[], item: Item): Target | null {
  if (item.kind === 'key') return { kind: 'lock' };
  const slots = slotsOf(task);
  if (!slots || item.kind !== slots.kind) return null;
  const n = before.filter((i) => i.kind === slots.kind).length;
  return n < slots.count ? { kind: 'slot', index: n } : { kind: 'extra', index: n - slots.count };
}

/** Первая позиция, где собранное расходится с нужным (или длина более короткого списка). */
function firstMismatch<T>(got: readonly T[], want: readonly T[]): number {
  let i = 0;
  while (i < got.length && i < want.length && got[i] === want[i]) i++;
  return i;
}

/**
 * Клеточка, которая мигает, когда пони дошла до замка, а задание не выполнено (§3.3):
 * пустой слот — «тут не хватает», красная клеточка — «это лишнее», замочек — «нужен ключик».
 */
export function blame(task: Task, got: readonly Item[], reason: Reason): Target {
  const firstExtra = (): Target => ({ kind: 'extra', index: Math.max(0, overflow(task, got).findIndex((e) => e.wrong)) });
  const slotOr = (i: number, slots: number): Target => (i < slots ? { kind: 'slot', index: i } : firstExtra());
  switch (reason.kind) {
    case 'locked':
      return { kind: 'lock' };
    case 'missingLetter':
    case 'missingPicture':
      return { kind: 'slot', index: 0 };
    case 'wrongLetter':
    case 'wrongPicture': {
      const kind = reason.kind === 'wrongLetter' ? 'letter' : 'picture';
      const first = got.find((i) => i.kind === kind);
      const firstWrong = first !== undefined && first.kind === kind && first.letter !== reason.want;
      return firstWrong ? { kind: 'slot', index: 0 } : firstExtra();
    }
    case 'wrongWord':
      return slotOr(firstMismatch([...reason.got], [...reason.want]), reason.want.length);
    case 'wrongCount':
      return slotOr(Math.min(reason.got, reason.want), reason.want);
    case 'wrongPattern':
      return slotOr(firstMismatch(colorsOf(got), reason.want), reason.want.length);
  }
}
```

- [ ] **Step 4: Запустить тест**

Run: `npm test -- src/ui/fx/cues.test.ts`
Expected: PASS, 12 passed

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(fx): клеточки значка — куда летит предмет и что мигает у замка"
```

---

### Task 3: Где вспыхивает звёздочка удара

**Files:**
- Create: `src/ui/fx/impact.ts`, `src/ui/fx/impact.test.ts`

Спека §3.2: вместо звука «бум» у края конца дорожки вспыхивает звёздочка. `impactOf` получает состояние редактора **до** действия и само действие, которое редактор отклонил (или после которого обрезал хвост).

- [ ] **Step 1: Написать падающий тест `src/ui/fx/impact.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { impactOf } from './impact';
import { initEditor, type EditorState } from '../../core/editor';
import { makeLevel } from '../../core/fixtures';

// 4×3: пони (0,1), замок (3,1), дерево (1,0).
const level = makeLevel({ obstacles: [{ x: 1, y: 0 }] });
const withDirs = (...dirs: ('up' | 'down' | 'left' | 'right')[]): EditorState => ({
  ...initEditor(level),
  blocks: dirs.map((dir) => ({ kind: 'dir', dir })),
});

describe('impactOf: where the bump star flashes', () => {
  it('hits the side of the path end the child pressed', () => {
    expect(impactOf(level, initEditor(level), { type: 'dir', dir: 'left' })).toEqual({ cell: { x: 0, y: 1 }, dir: 'left' });
    expect(impactOf(level, withDirs('right'), { type: 'dir', dir: 'up' })).toEqual({ cell: { x: 1, y: 1 }, dir: 'up' });
  });

  it('hits where ×N cannot repeat the pattern any further', () => {
    // Замок (3,2), дерево (3,1): узор ➡ трижды упирается в дерево на втором повторе.
    const stairs = makeLevel({ castle: { x: 3, y: 2 }, obstacles: [{ x: 3, y: 1 }], allowRepeat: true });
    const open: EditorState = { ...initEditor(stairs), blocks: [{ kind: 'repeat', pattern: ['right'], times: 1 }], open: true };
    expect(impactOf(stairs, open, { type: 'times', times: 3 })).toEqual({ cell: { x: 2, y: 1 }, dir: 'right' });
  });

  it('hits where a replaced arrow cuts the tail of a fix-the-path strip', () => {
    const fix = makeLevel({ obstacles: [{ x: 1, y: 0 }], preset: ['right', 'right', 'right'] });
    const selected: EditorState = { ...initEditor(fix), selected: 0 };
    // ⬆ вместо первой ➡: (0,0), дальше ➡ в дерево (1,0) — хвост обрезан.
    expect(impactOf(fix, selected, { type: 'dir', dir: 'up' })).toEqual({ cell: { x: 0, y: 0 }, dir: 'right' });
  });

  it('flashes in the middle of the path end when there is no side', () => {
    expect(impactOf(level, withDirs('right'), { type: 'repeat' })).toEqual({ cell: { x: 1, y: 1 }, dir: null });
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/ui/fx/impact.test.ts`
Expected: FAIL — `Error: Cannot find module './impact' imported from '…/src/ui/fx/impact.test.ts'`

- [ ] **Step 3: Реализовать `src/ui/fx/impact.ts`**

```ts
import type { Cell, Dir, Level } from '../../core/types';
import { canStep, pathCells } from '../../core/path';
import { validLength } from '../../core/fix';
import { editorDirs, type EditAction, type EditorState } from '../../core/editor';

/** Звёздочка удара: клетка конца дорожки и сторона, в которую пони не пустило (null — без стороны, в центре). */
export interface Impact {
  cell: Cell;
  dir: Dir | null;
}

function endOf(level: Level, dirs: readonly Dir[]): Cell {
  const cells = pathCells(level, dirs);
  return cells[cells.length - 1];
}

/**
 * Где вспыхивает звёздочка удара, когда редактор отклонил действие или обрезал хвост дорожки.
 * before — состояние редактора до действия.
 */
export function impactOf(level: Level, before: EditorState, action: EditAction): Impact {
  const dirs = editorDirs(before);
  const valid = dirs.slice(0, validLength(level, dirs));
  if (action.type === 'dir' && before.selected !== null) {
    // «Почини дорожку»: замена обрезала хвост — удар там, где пони теперь упирается.
    const next = [...dirs.slice(0, before.selected), action.dir, ...dirs.slice(before.selected + 1)];
    const ok = validLength(level, next);
    return { cell: endOf(level, next.slice(0, ok)), dir: next[ok] ?? null };
  }
  if (action.type === 'dir') return { cell: endOf(level, valid), dir: action.dir };
  const last = before.blocks[before.blocks.length - 1];
  if (action.type === 'times' && before.open && last?.kind === 'repeat') {
    const path = [...valid];
    for (let k = 1; k < action.times; k++) {
      for (const d of last.pattern) {
        if (!canStep(level, path, d)) return { cell: endOf(level, path), dir: d };
        path.push(d);
      }
    }
  }
  return { cell: endOf(level, valid), dir: null };
}
```

- [ ] **Step 4: Запустить тест**

Run: `npm test -- src/ui/fx/impact.test.ts`
Expected: PASS, 4 passed

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(fx): место звёздочки удара — край конца дорожки"
```

---

### Task 4: «Бум» без звука — тряска кнопки и звёздочка удара

**Files:**
- Create: `src/ui/fx/useFlash.ts`, `src/theme/pony/Effects.tsx`
- Modify: `src/ui/Board.tsx`, `src/ui/Controls.tsx`, `src/ui/LevelScreen.tsx`, `src/styles.css`

Любое отклонённое действие (стрелка за край или в дерево, лишняя стрелка в узоре, ×N, который не помещается, 🔁 не к месту) — нажатая кнопка трясётся, на поле вспыхивает звёздочка. Раньше тряслись только стрелки и только через свой таймер в `LevelScreen`; теперь все вспышки идут через `useFlash`.

- [ ] **Step 1: Создать `src/ui/fx/useFlash.ts`**

```ts
import { useCallback, useEffect, useRef, useState } from 'react';

/** Короткая анимация-вспышка. n растёт при каждом запуске: элемент с key={n} перемонтируется, и анимация идёт заново. */
export interface Flash<T> {
  value: T;
  n: number;
}

/** Вспышка, которая сама гаснет через ms. Возвращает текущую вспышку (или null) и функцию запуска. */
export function useFlash<T>(ms: number): [Flash<T> | null, (value: T) => void] {
  const [flash, setFlash] = useState<Flash<T> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const fire = useCallback(
    (value: T) => {
      setFlash((prev) => ({ value, n: (prev?.n ?? 0) + 1 }));
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setFlash(null), ms);
    },
    [ms],
  );
  return [flash, fire];
}
```

- [ ] **Step 2: Создать `src/theme/pony/Effects.tsx` — звёздочка удара**

```tsx
/** Лучи звезды: чередование дальних и ближних вершин вокруг центра (50, 50). */
function starPoints(rays: number, outer: number, inner: number): string {
  return Array.from({ length: rays * 2 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / rays - Math.PI / 2;
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

/** Мультяшная звёздочка удара — вместо звука «бум» (§3.2). */
export function ImpactStar({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <polygon points={starPoints(8, 46, 22)} fill="#fde047" stroke="#f97316" strokeWidth={4} strokeLinejoin="round" />
      <polygon points={starPoints(8, 24, 12)} fill="#fff" />
    </g>
  );
}
```

- [ ] **Step 3: Звёздочка на поле — в `src/ui/Board.tsx`**

Заменить:

```tsx
import type { Cell, Item, Level } from '../core/types';
import { key } from '../core/grid';
import { connections } from '../core/path';
import { Pony, type PonyMood } from '../theme/pony/Pony';
```

на:

```tsx
import type { Cell, Item, Level } from '../core/types';
import { key, move } from '../core/grid';
import { connections } from '../core/path';
import { Pony, type PonyMood } from '../theme/pony/Pony';
```

Заменить:

```tsx
import { Glade } from '../theme/pony/Glade';
import { Flower, Gate, Key } from '../theme/pony/Things';

export const CELL = 110;
```

на:

```tsx
import { Glade } from '../theme/pony/Glade';
import { Flower, Gate, Key } from '../theme/pony/Things';
import { ImpactStar } from '../theme/pony/Effects';
import type { Flash } from './fx/useFlash';
import type { Impact } from './fx/impact';

export const CELL = 110;
```

Заменить:

```tsx
  /** Растёт при каждом ударе о сломанную стрелку; 0 — удара не было. */
  bumpId?: number;
}

const place = (c: Cell) => `translate(${c.x * CELL} ${c.y * CELL})`;

function ItemSprite({ item }: { item: Item }) {
```

на:

```tsx
  /** Растёт при каждом ударе о сломанную стрелку; 0 — удара не было. */
  bumpId?: number;
  /** Звёздочка удара у края клетки (§3.2). */
  impact?: Flash<Impact> | null;
}

const place = (c: Cell) => `translate(${c.x * CELL} ${c.y * CELL})`;
const IMPACT = CELL * 0.6;

/** Звёздочка удара — на краю клетки со стороны удара или в центре клетки. */
function impactPlace({ cell, dir }: Impact) {
  const side = dir ? move({ x: 0, y: 0 }, dir) : { x: 0, y: 0 };
  const x = (cell.x + 0.5 + side.x / 2) * CELL - IMPACT / 2;
  const y = (cell.y + 0.5 + side.y / 2) * CELL - IMPACT / 2;
  return `translate(${x} ${y})`;
}

function ItemSprite({ item }: { item: Item }) {
```

Заменить:

```tsx
}

export function Board({ level, cells, ponyAt, picked, hintCell, mood, bumpId = 0 }: Props) {
  const w = level.cols * CELL;
  const h = level.rows * CELL;
```

на:

```tsx
}

export function Board({ level, cells, ponyAt, picked, hintCell, mood, bumpId = 0, impact = null }: Props) {
  const w = level.cols * CELL;
  const h = level.rows * CELL;
```

Заменить:

```tsx
        </g>
      </g>
    </svg>
  );
```

на:

```tsx
        </g>
      </g>
      {impact && (
        <g key={impact.n} transform={impactPlace(impact.value)} pointerEvents="none">
          <g className="fx-impact">
            <ImpactStar size={IMPACT} />
          </g>
        </g>
      )}
    </svg>
  );
```

- [ ] **Step 4: Трясётся любая кнопка пульта — в `src/ui/Controls.tsx`**

`buttonOf(action)` называет кнопку; трясущаяся кнопка получает новый `key`, чтобы анимация начиналась заново.

Заменить:

```tsx
import type { Dir } from '../core/types';
import { REPEAT_TIMES } from '../core/program';
import { ARROW } from './arrows';

interface Props {
```

на:

```tsx
import type { Dir } from '../core/types';
import { REPEAT_TIMES } from '../core/program';
import type { EditAction } from '../core/editor';
import { ARROW } from './arrows';

/** Какая кнопка пульта трясётся, когда действие отклонено: стрелка, 🔁 или ×N. */
export function buttonOf(action: EditAction): string | null {
  switch (action.type) {
    case 'dir':
      return action.dir;
    case 'repeat':
      return 'repeat';
    case 'times':
      return `times-${action.times}`;
    default:
      return null;
  }
}

interface Props {
```

Заменить:

```tsx
  /** Стрелки выключены и когда дорожка уже дошла до замка (§3.2). */
  arrowsDisabled: boolean;
  shakeDir: Dir | null;
  /** Меняется при каждом ударе — чтобы тряска повторялась. */
  shakeId: number;
```

на:

```tsx
  /** Стрелки выключены и когда дорожка уже дошла до замка (§3.2). */
  arrowsDisabled: boolean;
  /** Кнопка, которая трясётся (см. buttonOf). */
  shakeKey: string | null;
  /** Меняется при каждом ударе — чтобы тряска повторялась. */
  shakeId: number;
```

Заменить:

```tsx
  disabled,
  arrowsDisabled,
  shakeDir,
  shakeId,
  undoPulse,
```

на:

```tsx
  disabled,
  arrowsDisabled,
  shakeKey,
  shakeId,
  undoPulse,
```

Заменить:

```tsx
    fn();
  };

  // Раскладка не меняется: ⟲ 🗑 💡 на своих местах, ×2 ×3 ×4 встают на место 🔁 (правее всех).
```

на:

```tsx
    fn();
  };
  /** Трясущаяся кнопка получает новый key — анимация начинается заново при каждом ударе. */
  const shaken = (k: string) => (shakeKey === k ? { key: `${k}-${shakeId}`, shake: ' shake' } : { key: k, shake: '' });

  // Раскладка не меняется: ⟲ 🗑 💡 на своих местах, ×2 ×3 ×4 встают на место 🔁 (правее всех).
```

Заменить:

```tsx
          ? REPEAT_TIMES.map((n) => (
              <button
                key={n}
                className="btn btn--times"
                disabled={disabled}
                onClick={guarded(() => onTimes(n))}
```

на:

```tsx
          ? REPEAT_TIMES.map((n) => (
              <button
                key={shaken(`times-${n}`).key}
                className={`btn btn--times${shaken(`times-${n}`).shake}`}
                disabled={disabled}
                onClick={guarded(() => onTimes(n))}
```

Заменить:

```tsx
            ))
          : repeatAllowed && (
              <button className={repeatPulse ? 'btn btn--pulse' : 'btn'} disabled={disabled} onClick={guarded(onRepeat)} aria-label="Повтори">
                🔁
              </button>
```

на:

```tsx
            ))
          : repeatAllowed && (
              <button
                key={shaken('repeat').key}
                className={`btn${repeatPulse ? ' btn--pulse' : ''}${shaken('repeat').shake}`}
                disabled={disabled}
                onClick={guarded(onRepeat)}
                aria-label="Повтори"
              >
                🔁
              </button>
```

Заменить:

```tsx
        {LAYOUT.map(({ dir, label }) => (
          <button
            key={shakeDir === dir ? `${dir}-${shakeId}` : dir}
            className={shakeDir === dir ? 'btn btn--arrow shake' : 'btn btn--arrow'}
            disabled={disabled || arrowsDisabled}
            onClick={() => onDir(dir)}
```

на:

```tsx
        {LAYOUT.map(({ dir, label }) => (
          <button
            key={shaken(dir).key}
            className={`btn btn--arrow${shaken(dir).shake}`}
            disabled={disabled || arrowsDisabled}
            onClick={() => onDir(dir)}
```

- [ ] **Step 5: Удар в `src/ui/LevelScreen.tsx`**

Заменить:

```tsx
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Cell, Dir, Item, Level } from '../core/types';
import { isComplete, pathCells } from '../core/path';
import { collected, run } from '../core/run';
```

на:

```tsx
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Cell, Item, Level } from '../core/types';
import { isComplete, pathCells } from '../core/path';
import { collected, run } from '../core/run';
```

Заменить:

```tsx
import type { PonyMood } from '../theme/pony/Pony';
import { Board } from './Board';
import { Controls } from './Controls';
import { ProgramStrip } from './ProgramStrip';
import { ResultOverlay } from './ResultOverlay';
```

на:

```tsx
import type { PonyMood } from '../theme/pony/Pony';
import { Board } from './Board';
import { Controls, buttonOf } from './Controls';
import { impactOf, type Impact } from './fx/impact';
import { useFlash } from './fx/useFlash';
import { ProgramStrip } from './ProgramStrip';
import { ResultOverlay } from './ResultOverlay';
```

Заменить:

```tsx
  const [undoPulse, setUndoPulse] = useState(false);
  const [repeatPulse, setRepeatPulse] = useState(false);
  /** n растёт при каждом ударе — кнопка перемонтируется, и анимация тряски начинается заново. */
  const [shake, setShake] = useState<{ dir: Dir; n: number } | null>(null);
  const shakeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [stars, setStars] = useState(0);
  const alive = useRef(true);
```

на:

```tsx
  const [undoPulse, setUndoPulse] = useState(false);
  const [repeatPulse, setRepeatPulse] = useState(false);
  /** Удар — вместо звука «бум»: трясётся кнопка, у края дорожки вспыхивает звёздочка (§3.2). */
  const [shake, shakeButton] = useFlash<string>(400);
  const [impact, flashImpact] = useFlash<Impact>(450);
  const [stars, setStars] = useState(0);
  const alive = useRef(true);
```

Заменить:

```tsx
    return () => {
      alive.current = false;
      clearTimeout(shakeTimer.current);
    };
  }, [level]);
```

на:

```tsx
    return () => {
      alive.current = false;
    };
  }, [level]);
```

Заменить:

```tsx
  }

  function bump(d: Dir | null) {
    if (!d) return;
    setShake((prev) => ({ dir: d, n: (prev?.n ?? 0) + 1 }));
    clearTimeout(shakeTimer.current);
    shakeTimer.current = setTimeout(() => setShake(null), 400);
  }

  function apply(action: EditAction) {
    if (phase !== 'build') return;
```

на:

```tsx
  }

  function apply(action: EditAction) {
    if (phase !== 'build') return;
```

Заменить:

```tsx
    clearHint();
    setEditor(r.state);
    if (r.bump) bump(action.type === 'dir' ? action.dir : null);
  }
```

на:

```tsx
    clearHint();
    setEditor(r.state);
    if (r.bump) {
      flashImpact(impactOf(level, editor, action));
      const button = buttonOf(action);
      if (button) shakeButton(button);
    }
  }
```

Заменить:

```tsx
          mood={mood}
          bumpId={ponyBump}
        />
      </div>
```

на:

```tsx
          mood={mood}
          bumpId={ponyBump}
          impact={impact}
        />
      </div>
```

Заменить:

```tsx
        disabled={phase !== 'build'}
        arrowsDisabled={editor.selected === null && isComplete(level, validDirs)}
        shakeDir={shake?.dir ?? null}
        shakeId={shake?.n ?? 0}
        undoPulse={undoPulse}
```

на:

```tsx
        disabled={phase !== 'build'}
        arrowsDisabled={editor.selected === null && isComplete(level, validDirs)}
        shakeKey={shake?.value ?? null}
        shakeId={shake?.n ?? 0}
        undoPulse={undoPulse}
```

- [ ] **Step 6: Стили в `src/styles.css`**

Анимация звёздочки и блок «меньше движения» в конце файла (его дополняют следующие задачи).

Заменить:

```css
  to { transform: scale(1); }
}

.level {
```

на:

```css
  to { transform: scale(1); }
}
@keyframes impact {
  0% { transform: scale(0.2); opacity: 1; }
  40% { transform: scale(1.15); opacity: 1; }
  100% { transform: scale(0.9); opacity: 0; }
}
@keyframes fade-out {
  from { opacity: 1; }
  to { opacity: 0; }
}

/* Анимации эмоций вместо звука (§2). */
.fx-impact { transform-box: fill-box; transform-origin: center; animation: impact 0.45s ease-out both; }

.level {
```

Заменить:

```css

.btn--times { font-size: 34px; font-weight: 800; color: var(--violet); min-width: 80px; }
```

на:

```css

.btn--times { font-size: 34px; font-weight: 800; color: var(--violet); min-width: 80px; }

/* Меньше движения (§2): эмоции остаются, но без прыжков и полётов — короткие вспышки и лёгкое покачивание. */
@keyframes shake-soft {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(-2px); }
}
@media (prefers-reduced-motion: reduce) {
  .shake { animation-name: shake-soft; }
  .fx-impact { animation-name: fade-out; }
}
```

- [ ] **Step 7: Типы, тесты, сборка**

Run: `npx tsc --noEmit && npm test`
Expected: PASS, 522 passed

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(ui): удар без звука — трясётся кнопка, у края дорожки звёздочка"
```

---

### Task 5: Исходы прогона — грустная пони, «пуф», мигающая клеточка, тряска ворот

**Files:**
- Modify: `src/theme/pony/Effects.tsx`, `src/theme/pony/Pony.tsx`, `src/ui/TaskBadge.tsx`, `src/ui/Board.tsx`, `src/ui/LevelScreen.tsx`, `src/styles.css`

Спека §3.3, §4.2, §4.3: вместо фраз-объяснений — анимация. Тупик: облачко «пуф» над концом дорожки. Сломанная стрелка: звёздочка удара. Не то задание: мигает клеточка значка, выбранная `blame()`. Нет ключа: трясётся решётка, мигает замочек. Во всех случаях пони грустит: ушко опускается, катится слезинка.

- [ ] **Step 1: Облачко «пуф» — в `src/theme/pony/Effects.tsx`**

Заменить:

```tsx
  );
}
```

на:

```tsx
  );
}

/** Облачко «пуф» над концом дорожки — дорожка кончилась раньше замка (§3.3). */
export function Puff({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <g fill="#f1f5f9" stroke="#94a3b8" strokeWidth={2.5}>
        <circle cx={62} cy={24} r={10} />
        <circle cx={76} cy={18} r={13} />
        <circle cx={88} cy={26} r={9} />
      </g>
      <rect x={60} y={24} width={30} height={9} fill="#f1f5f9" />
      <path d="M52 34 l-6 4 M56 40 l-4 6" stroke="#94a3b8" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
}
```

- [ ] **Step 2: Грустная пони — ушко и слезинка, в `src/theme/pony/Pony.tsx`**

Заменить:

```tsx
        <path d="M62 54 L69 33 L80 37 L73 58 Z" fill={colors.body} />
        <ellipse cx={78} cy={32} rx={13} ry={10} fill={colors.body} {...line} />
        <path d="M71 25 L73 13 L79 23 Z" fill={colors.body} {...line} />
        <path d="M71 21 C 60 25, 57 40, 62 53 C 66 45, 66 34, 75 27 Z" fill={colors.mane} />
        <circle cx={82} cy={30} r={3} fill="#1f2937" />
        <circle cx={83} cy={29} r={1} fill="#fff" />
        <circle cx={85} cy={36} r={2.5} fill="#f9a8d4" />
      </g>
    </g>
```

на:

```tsx
        <path d="M62 54 L69 33 L80 37 L73 58 Z" fill={colors.body} />
        <ellipse cx={78} cy={32} rx={13} ry={10} fill={colors.body} {...line} />
        {/* Ушко: у грустной пони опускается назад. */}
        <path className="pony__ear" d="M71 25 L73 13 L79 23 Z" fill={colors.body} {...line} />
        <path d="M71 21 C 60 25, 57 40, 62 53 C 66 45, 66 34, 75 27 Z" fill={colors.mane} />
        <circle cx={82} cy={30} r={3} fill="#1f2937" />
        <circle cx={83} cy={29} r={1} fill="#fff" />
        <circle cx={85} cy={36} r={2.5} fill="#f9a8d4" />
        {mood === 'sad' && <path className="pony__tear" d="M84 34 Q81 39 84 41 Q87 39 84 34 Z" fill="#60a5fa" />}
      </g>
    </g>
```

- [ ] **Step 3: Заменить `src/ui/TaskBadge.tsx` целиком**

Каждая клеточка получает `data-target` (по нему её найдёт полёт предмета в Task 7) и класс `blink`, если `blame` указал на неё; у замочка — `data-target="lock"`.

```tsx
import type { ReactNode } from 'react';
import type { Item, Task } from '../core/types';
import { colorsOf, hasKey } from '../core/tasks';
import { letterInfo } from '../content/alphabet';
import { PICTURES } from '../theme/pony/pictures';
import { FLOWER_FILL } from '../theme/pony/Things';
import { overflow } from './badge';
import { targetKey, type Target } from './fx/cues';

interface SlotProps {
  /** Имя клеточки (targetKey): по нему её находят полёт предмета и мигание. */
  target: string;
  /** Мигающая клеточка — «вот что не так» у замка (§3.3). */
  hot: string | null;
  filled: boolean;
  wrong?: boolean;
  children: ReactNode;
}

/** Клеточка над замком: пустая (бледная подсказка) или заполненная во время прогона (§4). */
function Slot({ target, hot, filled, wrong = false, children }: SlotProps) {
  const cls = ['slot', filled && 'slot--filled', wrong && 'slot--wrong', target === hot && 'blink'].filter(Boolean).join(' ');
  return (
    <span className={cls} data-target={target}>
      {children}
    </span>
  );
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

const slot = (i: number) => targetKey({ kind: 'slot', index: i });

function TaskIcon({ task, got, hot }: { task: Task; got: readonly Item[]; hot: string | null }) {
  switch (task.type) {
    case 'reach':
      return <span>🏰</span>;
    case 'deliverLetter': {
      const picked = letters(got, 'letter')[0];
      return (
        <Slot target={slot(0)} hot={hot} filled={picked !== undefined} wrong={picked !== undefined && picked !== task.letter}>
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
          <Slot target={slot(0)} hot={hot} filled={picked !== undefined} wrong={picked !== undefined && picked !== task.letter}>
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
            <Slot key={i} target={slot(i)} hot={hot} filled={i < picked.length} wrong={i < picked.length && picked[i] !== ch}>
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
            <Slot key={i} target={slot(i)} hot={hot} filled={i < n}>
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
              <Slot key={i} target={slot(i)} hot={hot} filled={i < picked.length} wrong={i < picked.length && picked[i] !== c}>
                {shown ? <Dot fill={FLOWER_FILL[shown]} /> : <span className="slot__q">?</span>}
              </Slot>
            );
          })}
        </>
      );
    }
  }
}

/** Как лишний предмет выглядит в дополнительной клеточке. */
function ExtraIcon({ item }: { item: Item }) {
  switch (item.kind) {
    case 'apple':
      return <>🍎</>;
    case 'flower':
      return <Dot fill={FLOWER_FILL[item.color]} />;
    case 'letter':
      return <span className="task__letter">{item.letter}</span>;
    case 'picture':
      return <PictureIcon letter={item.letter} />;
    case 'key':
      return <>🔑</>;
  }
}

interface Props {
  task: Task;
  locked: boolean;
  /** Подобранное во время прогона — клеточки заполняются по ходу (§4). */
  got: readonly Item[];
  /** Что не так у замка: эта клеточка или замочек мигает. */
  blame?: Target | null;
}

/** Задание над полем — только картинками: вслух его читает родитель (§2). */
export function TaskBadge({ task, locked, got, blame = null }: Props) {
  const hot = blame ? targetKey(blame) : null;
  return (
    <div className="task" aria-label="Задание">
      {locked && (
        <span className={hot === 'lock' ? 'task__lock blink' : 'task__lock'} data-target="lock">
          {hasKey(got) ? '🔓' : '🔒'}
        </span>
      )}
      <TaskIcon task={task} got={got} hot={hot} />
      {overflow(task, got).map(({ item, wrong }, i) => {
        const target = targetKey({ kind: 'extra', index: i });
        return (
          <Slot key={target} target={target} hot={hot} filled wrong={wrong}>
            <ExtraIcon item={item} />
          </Slot>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 4: «Пуф» и решётка поверх пони — в `src/ui/Board.tsx`**

Решётка ворот теперь рисуется после пони: пони, пришедшая без ключика, упирается в неё, и тряску видно.

Заменить:

```tsx
import { Glade } from '../theme/pony/Glade';
import { Flower, Gate, Key } from '../theme/pony/Things';
import { ImpactStar } from '../theme/pony/Effects';
import type { Flash } from './fx/useFlash';
import type { Impact } from './fx/impact';
```

на:

```tsx
import { Glade } from '../theme/pony/Glade';
import { Flower, Gate, Key } from '../theme/pony/Things';
import { ImpactStar, Puff } from '../theme/pony/Effects';
import type { Flash } from './fx/useFlash';
import type { Impact } from './fx/impact';
```

Заменить:

```tsx
  /** Звёздочка удара у края клетки (§3.2). */
  impact?: Flash<Impact> | null;
}
```

на:

```tsx
  /** Звёздочка удара у края клетки (§3.2). */
  impact?: Flash<Impact> | null;
  /** Облачко «пуф» над концом дорожки — тупик (§3.3). */
  puff?: Flash<Cell> | null;
  /** Решётка ворот трясётся — пони пришла без ключика (§4.2). */
  gateShake?: Flash<true> | null;
}
```

Заменить:

```tsx
}

export function Board({ level, cells, ponyAt, picked, hintCell, mood, bumpId = 0, impact = null }: Props) {
  const w = level.cols * CELL;
  const h = level.rows * CELL;
```

на:

```tsx
}

export function Board({ level, cells, ponyAt, picked, hintCell, mood, bumpId = 0, impact = null, puff = null, gateShake = null }: Props) {
  const w = level.cols * CELL;
  const h = level.rows * CELL;
```

Заменить:

```tsx
      <g transform={place(level.castle)}>
        <Castle size={CELL} />
        {gateClosed && <Gate size={CELL} />}
      </g>
      {hintCell && (
```

на:

```tsx
      <g transform={place(level.castle)}>
        <Castle size={CELL} />
      </g>
      {hintCell && (
```

Заменить:

```tsx
        </g>
      </g>
      {impact && (
        <g key={impact.n} transform={impactPlace(impact.value)} pointerEvents="none">
```

на:

```tsx
        </g>
      </g>
      {/* Решётка поверх пони: без ключика пони упирается в неё, и решётка трясётся (§4.2). */}
      {gateClosed && (
        <g transform={place(level.castle)}>
          <g key={gateShake?.n ?? 0} className={gateShake ? 'shake' : undefined}>
            <Gate size={CELL} />
          </g>
        </g>
      )}
      {puff && (
        <g key={puff.n} transform={place(puff.value)} pointerEvents="none">
          <g className="fx-puff">
            <Puff size={CELL} />
          </g>
        </g>
      )}
      {impact && (
        <g key={impact.n} transform={impactPlace(impact.value)} pointerEvents="none">
```

- [ ] **Step 5: Исходы в `src/ui/LevelScreen.tsx`**

Заменить:

```tsx
import { Controls, buttonOf } from './Controls';
import { impactOf, type Impact } from './fx/impact';
import { useFlash } from './fx/useFlash';
import { ProgramStrip } from './ProgramStrip';
```

на:

```tsx
import { Controls, buttonOf } from './Controls';
import { impactOf, type Impact } from './fx/impact';
import { blame, type Target } from './fx/cues';
import { useFlash } from './fx/useFlash';
import { ProgramStrip } from './ProgramStrip';
```

Заменить:

```tsx
  const [shake, shakeButton] = useFlash<string>(400);
  const [impact, flashImpact] = useFlash<Impact>(450);
  const [stars, setStars] = useState(0);
  const alive = useRef(true);
```

на:

```tsx
  const [shake, shakeButton] = useFlash<string>(400);
  const [impact, flashImpact] = useFlash<Impact>(450);
  /** Исходы прогона без голоса (§3.3): облачко у тупика, тряска ворот, мигающая клеточка значка. */
  const [puff, flashPuff] = useFlash<Cell>(900);
  const [gateShake, flashGate] = useFlash<true>(400);
  const [blamed, flashBlame] = useFlash<Target>(SAD_MS);
  const [stars, setStars] = useState(0);
  const alive = useRef(true);
```

Заменить:

```tsx
    const last = events[events.length - 1];
    if (last.type === 'deadEnd') {
      // Сломанная стрелка «почини дорожку»: пони упирается в дерево или край — вздрагивает.
      const broken = valid < dirs.length;
      setMood('sad');
      if (broken) setPonyBump((n) => n + 1);
      await wait(SAD_MS);
      if (!alive.current) return;
```

на:

```tsx
    const last = events[events.length - 1];
    if (last.type === 'deadEnd') {
      // Сломанная стрелка «почини дорожку»: пони упирается в дерево или край — вздрагивает, вспыхивает звёздочка.
      // Обычный тупик: над концом дорожки — облачко «пуф».
      const broken = valid < dirs.length;
      const end = cells[cells.length - 1];
      setMood('sad');
      if (broken) {
        setPonyBump((n) => n + 1);
        flashImpact({ cell: end, dir: dirs[valid] });
      } else {
        flashPuff(end);
      }
      await wait(SAD_MS);
      if (!alive.current) return;
```

Заменить:

```tsx
    }

    const verdict = checkLevel(level, collected(events));
    if (!verdict.ok) {
      setMood('sad');
      await wait(SAD_MS);
      if (alive.current) resetRun();
```

на:

```tsx
    }

    const items = collected(events);
    const verdict = checkLevel(level, items);
    if (!verdict.ok) {
      setMood('sad');
      flashBlame(blame(level.task, items, verdict.reason));
      if (verdict.reason.kind === 'locked') flashGate(true);
      await wait(SAD_MS);
      if (alive.current) resetRun();
```

Заменить:

```tsx
          🗺️
        </button>
        <TaskBadge task={level.task} locked={!!level.locked} got={got} />
      </header>
      <div className="level__field" style={{ '--cols': level.cols, '--rows': level.rows } as CSSProperties}>
```

на:

```tsx
          🗺️
        </button>
        <TaskBadge task={level.task} locked={!!level.locked} got={got} blame={blamed?.value ?? null} />
      </header>
      <div className="level__field" style={{ '--cols': level.cols, '--rows': level.rows } as CSSProperties}>
```

Заменить:

```tsx
          bumpId={ponyBump}
          impact={impact}
        />
      </div>
```

на:

```tsx
          bumpId={ponyBump}
          impact={impact}
          puff={puff}
          gateShake={gateShake}
        />
      </div>
```

- [ ] **Step 6: Стили в `src/styles.css`**

`.task .blink` сильнее `.slot--filled` по специфичности — иначе заполненная клеточка не мигала бы.

Заменить:

```css
/* Анимации эмоций вместо звука (§2). */
.fx-impact { transform-box: fill-box; transform-origin: center; animation: impact 0.45s ease-out both; }

.level {
```

на:

```css
/* Анимации эмоций вместо звука (§2). */
.fx-impact { transform-box: fill-box; transform-origin: center; animation: impact 0.45s ease-out both; }
.fx-puff { transform-box: fill-box; transform-origin: center bottom; animation: puff 0.9s ease-out both; }
.task .blink { animation: blink 0.5s ease-in-out 3; }
.task__lock { display: inline-block; border-radius: 50%; }

@keyframes puff {
  0% { transform: scale(0.3); opacity: 0; }
  30% { transform: scale(1.1); opacity: 1; }
  100% { transform: translateY(-12px) scale(1); opacity: 0; }
}
@keyframes blink {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); box-shadow: 0 0 0 6px #fca5a5; }
}
@keyframes drip {
  from { transform: translateY(0); opacity: 1; }
  to { transform: translateY(8px); opacity: 0.3; }
}

.level {
```

Заменить:

```css
.pony--happy { animation: hop 0.5s ease-in-out infinite; }
.pony--sad { transform: rotate(6deg); }

.strip {
```

на:

```css
.pony--happy { animation: hop 0.5s ease-in-out infinite; }
.pony--sad { transform: rotate(6deg); }
.pony__ear { transform-box: fill-box; transform-origin: 30% 100%; transition: transform 0.3s; }
.pony--sad .pony__ear { transform: rotate(-70deg); }
.pony__tear { animation: drip 0.8s ease-in infinite; }

.strip {
```

Заменить:

```css
  .shake { animation-name: shake-soft; }
  .fx-impact { animation-name: fade-out; }
}
```

на:

```css
  .shake { animation-name: shake-soft; }
  .fx-impact { animation-name: fade-out; }
  .fx-puff { animation-name: fade-out; }
  .task .blink { animation-name: blink-soft; }
  .pony__tear { animation: none; }
}
@keyframes blink-soft {
  50% { opacity: 0.4; }
}
```

- [ ] **Step 7: Типы, тесты, сборка**

Run: `npx tsc --noEmit && npm test`
Expected: PASS, 522 passed

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(ui): исходы без голоса — грустная пони, «пуф», мигающая клеточка, тряска ворот"
```

---

### Task 6: Победа — салют, прыжки пони, звёзды по одной

**Files:**
- Create: `src/ui/fx/burst.ts`, `src/ui/fx/burst.test.ts`, `src/ui/fx/Confetti.tsx`
- Modify: `src/theme/pony/Pony.tsx`, `src/ui/ResultOverlay.tsx`, `src/ui/LevelScreen.tsx`, `src/styles.css`

Спека §3.3: «салют, звёзды». Новая фаза `won`: 1,2 с конфетти и салют на весь экран, пони прыгает; затем карточка, звёзды прилетают по одной. Чистая часть — `burst()`: куда летит каждый кусочек.

- [ ] **Step 1: Написать падающий тест `src/ui/fx/burst.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { burst, CONFETTI_COLORS } from './burst';

/** Предсказуемый генератор для тестов (линейный конгруэнтный). */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('burst', () => {
  it('makes the requested number of pieces', () => {
    expect(burst(70, seeded(1))).toHaveLength(70);
    expect(burst(0, seeded(1))).toEqual([]);
  });

  it('throws every piece outward, but not further than one radius', () => {
    for (const p of burst(200, seeded(2))) {
      const r = Math.hypot(p.x, p.y);
      expect(r).toBeGreaterThanOrEqual(0.4 - 1e-9);
      expect(r).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it('uses the whole rainbow and staggers the start a little', () => {
    const pieces = burst(60, seeded(3));
    expect(new Set(pieces.map((p) => p.color))).toEqual(new Set(CONFETTI_COLORS));
    for (const p of pieces) {
      expect(p.delay).toBeGreaterThanOrEqual(0);
      expect(p.delay).toBeLessThanOrEqual(300);
    }
  });

  it('is repeatable with the same random source', () => {
    expect(burst(10, seeded(4))).toEqual(burst(10, seeded(4)));
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/ui/fx/burst.test.ts`
Expected: FAIL — `Error: Cannot find module './burst' imported from '…/src/ui/fx/burst.test.ts'`

- [ ] **Step 3: Реализовать `src/ui/fx/burst.ts`**

```ts
export type PieceShape = 'square' | 'circle' | 'strip';

/** Кусочек конфетти: x, y — куда он долетит (доли радиуса разлёта, от −1 до 1), delay — задержка в мс. */
export interface Piece {
  x: number;
  y: number;
  rotate: number;
  color: string;
  shape: PieceShape;
  delay: number;
}

/** Цвета радуги, как у тропинки на карте. */
export const CONFETTI_COLORS = ['#f87171', '#fbbf24', '#4ade80', '#60a5fa', '#c084fc', '#f472b6'];
const SHAPES: PieceShape[] = ['square', 'circle', 'strip'];

/** Разлёт из одной точки во все стороны: салют и конфетти победы (§3.3). rand — источник случайности [0, 1). */
export function burst(count: number, rand: () => number = Math.random): Piece[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = rand() * Math.PI * 2;
    const reach = 0.4 + rand() * 0.6;
    return {
      x: Math.cos(angle) * reach,
      y: Math.sin(angle) * reach,
      rotate: Math.round(rand() * 720 - 360),
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      shape: SHAPES[i % SHAPES.length],
      delay: Math.round(rand() * 300),
    };
  });
}
```

- [ ] **Step 4: Запустить тест**

Run: `npm test -- src/ui/fx/burst.test.ts`
Expected: PASS, 4 passed

- [ ] **Step 5: Создать `src/ui/fx/Confetti.tsx`**

```tsx
import { useMemo, type CSSProperties } from 'react';
import { burst, type Piece } from './burst';

/** Где над экраном вспыхивают салюты (проценты ширины и высоты) и с какой задержкой. */
const SALUTES = [
  { left: 22, top: 26, delay: 250 },
  { left: 78, top: 22, delay: 550 },
  { left: 50, top: 12, delay: 850 },
];

function Pieces({ pieces, extraDelay = 0 }: { pieces: Piece[]; extraDelay?: number }) {
  return (
    <>
      {pieces.map((p, i) => (
        <span
          key={i}
          className={`confetti__piece confetti__piece--${p.shape}`}
          style={
            {
              '--x': p.x,
              '--y': p.y,
              '--r': `${p.rotate}deg`,
              background: p.color,
              animationDelay: `${p.delay + extraDelay}ms`,
            } as CSSProperties
          }
        />
      ))}
    </>
  );
}

/** Победа (§3.3): конфетти из центра экрана и три салюта сверху. Не мешает нажатиям. */
export function Confetti() {
  const confetti = useMemo(() => burst(70), []);
  const salutes = useMemo(() => SALUTES.map((s) => ({ ...s, sparks: burst(14) })), []);
  return (
    <div className="confetti" aria-hidden="true">
      <div className="confetti__origin" style={{ left: '50%', top: '55%' }}>
        <Pieces pieces={confetti} />
      </div>
      {salutes.map((s) => (
        <div key={s.left} className="confetti__origin salute" style={{ left: `${s.left}%`, top: `${s.top}%` }}>
          <Pieces pieces={s.sparks} extraDelay={s.delay} />
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 6: Настроение `win` — в `src/theme/pony/Pony.tsx`**

Заменить:

```tsx
export const PONY_PINK: PonyColors = { body: '#fbcfe8', mane: '#a78bfa' };

export type PonyMood = 'idle' | 'happy' | 'sad';

interface Props {
```

на:

```tsx
export const PONY_PINK: PonyColors = { body: '#fbcfe8', mane: '#a78bfa' };

/** win — большие прыжки на победе (§3.3). */
export type PonyMood = 'idle' | 'happy' | 'sad' | 'win';

interface Props {
```

- [ ] **Step 7: Звёзды по одной — в `src/ui/ResultOverlay.tsx`**

Заменить:

```tsx
        <div className="stars">
          {[1, 2, 3].map((i) => (
            <span key={i} className={i <= stars ? 'star star--on' : 'star'} style={{ animationDelay: `${i * 0.2}s` }}>
              ★
            </span>
```

на:

```tsx
        <div className="stars">
          {[1, 2, 3].map((i) => (
            // Звёзды прилетают по одной (§3.3).
            <span key={i} className={i <= stars ? 'star star--on' : 'star'} style={{ animationDelay: `${0.2 + (i - 1) * 0.4}s` }}>
              ★
            </span>
```

- [ ] **Step 8: Фаза `won` в `src/ui/LevelScreen.tsx`**

Заменить:

```tsx
import { blame, type Target } from './fx/cues';
import { useFlash } from './fx/useFlash';
import { ProgramStrip } from './ProgramStrip';
import { ResultOverlay } from './ResultOverlay';
```

на:

```tsx
import { blame, type Target } from './fx/cues';
import { useFlash } from './fx/useFlash';
import { Confetti } from './fx/Confetti';
import { ProgramStrip } from './ProgramStrip';
import { ResultOverlay } from './ResultOverlay';
```

Заменить:

```tsx
/** Сколько пони грустит после неудачи, прежде чем дорожку снова можно править. */
const SAD_MS = 1500;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

type Phase = 'build' | 'running' | 'done';

interface Props {
```

на:

```tsx
/** Сколько пони грустит после неудачи, прежде чем дорожку снова можно править. */
const SAD_MS = 1500;
/** Сколько пони прыгает под салютом, прежде чем показать звёзды. */
const WIN_MS = 1200;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** won — салют и прыжки пони, done — карточка со звёздами. */
type Phase = 'build' | 'running' | 'won' | 'done';

interface Props {
```

Заменить:

```tsx
      ? fixStars(editor.edits)
      : starsFor(validDirs.length, shortest, level.allowRepeat ? { usedRepeat: usesRepeat(editor.blocks) } : undefined);
    setMood('happy');
    setStars(earned);
    setPhase('done');
    onComplete(earned);
  }
```

на:

```tsx
      ? fixStars(editor.edits)
      : starsFor(validDirs.length, shortest, level.allowRepeat ? { usedRepeat: usesRepeat(editor.blocks) } : undefined);
    setMood('win');
    setStars(earned);
    setPhase('won');
    onComplete(earned);
    await wait(WIN_MS);
    if (alive.current) setPhase('done');
  }
```

Заменить:

```tsx
        onTimes={(times) => apply({ type: 'times', times })}
      />
      {phase === 'done' && (
        <ResultOverlay stars={stars} hasNext={hasNext} onNext={onNext} onReplay={onReplay} onMap={onMap} />
```

на:

```tsx
        onTimes={(times) => apply({ type: 'times', times })}
      />
      {(phase === 'won' || phase === 'done') && <Confetti />}
      {phase === 'done' && (
        <ResultOverlay stars={stars} hasNext={hasNext} onNext={onNext} onReplay={onReplay} onMap={onMap} />
```

- [ ] **Step 9: Стили в `src/styles.css`**

Заменить:

```css
  50% { transform: scale(1.2); box-shadow: 0 0 0 6px #fca5a5; }
}
@keyframes drip {
  from { transform: translateY(0); opacity: 1; }
```

на:

```css
  50% { transform: scale(1.2); box-shadow: 0 0 0 6px #fca5a5; }
}
@keyframes jump {
  0%, 100% { transform: translateY(0) scale(1, 1); }
  15% { transform: translateY(0) scale(1.1, 0.9); }
  50% { transform: translateY(-26px) scale(0.95, 1.05); }
  85% { transform: translateY(0) scale(1.05, 0.95); }
}
@keyframes star-in {
  0% { transform: translateY(-240px) scale(0.2) rotate(-180deg); opacity: 0; }
  70% { transform: translateY(10px) scale(1.2) rotate(10deg); opacity: 1; }
  100% { transform: none; opacity: 1; }
}
@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes confetti {
  0% { transform: translate(0, 0) rotate(0) scale(0.4); opacity: 1; }
  70% { opacity: 1; }
  100% { transform: translate(calc(var(--x) * 55vmax), calc(var(--y) * 40vmax + 20vh)) rotate(var(--r)); opacity: 0; }
}
@keyframes salute {
  0% { transform: translate(0, 0) scale(0.3); opacity: 1; }
  100% { transform: translate(calc(var(--x) * 18vmin), calc(var(--y) * 18vmin)) scale(1); opacity: 0; }
}
.confetti { position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 10; }
.confetti__origin { position: absolute; width: 0; height: 0; }
.confetti__piece { position: absolute; width: 14px; height: 10px; border-radius: 2px; animation: confetti 1.6s cubic-bezier(0.2, 0.7, 0.4, 1) both; }
.confetti__piece--circle { width: 12px; height: 12px; border-radius: 50%; }
.confetti__piece--strip { width: 6px; height: 18px; }
.salute .confetti__piece { width: 10px; height: 10px; border-radius: 50%; animation-name: salute; animation-duration: 1s; }
@keyframes drip {
  from { transform: translateY(0); opacity: 1; }
```

Заменить:

```css
.pony { transform-box: fill-box; transform-origin: center bottom; }
.pony--happy { animation: hop 0.5s ease-in-out infinite; }
.pony--sad { transform: rotate(6deg); }
.pony__ear { transform-box: fill-box; transform-origin: 30% 100%; transition: transform 0.3s; }
```

на:

```css
.pony { transform-box: fill-box; transform-origin: center bottom; }
.pony--happy { animation: hop 0.5s ease-in-out infinite; }
.pony--win { animation: jump 0.6s ease-in-out infinite; }
.pony--sad { transform: rotate(6deg); }
.pony__ear { transform-box: fill-box; transform-origin: 30% 100%; transition: transform 0.3s; }
```

Заменить:

```css
.stars { display: flex; gap: 12px; }
.star { font-size: 96px; color: #e5e7eb; }
.star--on { color: #facc15; animation: pop 0.4s both; }
.overlay__buttons { display: flex; gap: 20px; align-items: center; }
```

на:

```css
.stars { display: flex; gap: 12px; }
.star { font-size: 96px; color: #e5e7eb; }
.star--on { color: #facc15; animation: star-in 0.6s ease-out both; }
.overlay__buttons { display: flex; gap: 20px; align-items: center; }
```

Заменить:

```css
  .task .blink { animation-name: blink-soft; }
  .pony__tear { animation: none; }
}
@keyframes blink-soft {
```

на:

```css
  .task .blink { animation-name: blink-soft; }
  .pony__tear { animation: none; }
  .pony--win { animation-name: hop; }
  .star--on { animation-name: fade-in; }
  .confetti__piece, .salute .confetti__piece {
    animation-name: fade-out;
    transform: translate(calc(var(--x) * 30vmin), calc(var(--y) * 30vmin));
  }
}
@keyframes blink-soft {
```

- [ ] **Step 10: Типы, тесты, сборка**

Run: `npx tsc --noEmit && npm test`
Expected: PASS, 526 passed

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat(ui): победа — салют, прыжки пони, звёзды прилетают по одной"
```

---

### Task 7: Подобранный предмет летит в клеточку значка

**Files:**
- Create: `src/ui/fx/geometry.ts`, `src/ui/fx/geometry.test.ts`, `src/ui/ItemIcon.tsx`, `src/ui/fx/FlyLayer.tsx`
- Modify: `src/ui/TaskBadge.tsx`, `src/ui/LevelScreen.tsx`, `src/styles.css`

Спека §3.3, §4: предмет исчезает с поля и со звёздочками летит в свою клеточку значка; по прилёте клеточка заполняется и «пружинит». Пони ждёт на клетке, пока предмет летит. Значок предмета переезжает из `TaskBadge` в `ItemIcon.tsx` — его рисуют и лишние клеточки, и полёт.

- [ ] **Step 1: Написать падающий тест `src/ui/fx/geometry.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { boxCenter, cellCenter } from './geometry';

describe('geometry', () => {
  it('finds the middle of a box on screen', () => {
    expect(boxCenter({ left: 10, top: 20, width: 100, height: 40 })).toEqual({ x: 60, y: 40 });
  });

  it('finds the middle of a board cell on screen', () => {
    const board = { left: 100, top: 50, width: 400, height: 300 };
    expect(cellCenter(board, 4, 3, { x: 0, y: 0 })).toEqual({ x: 150, y: 100 });
    expect(cellCenter(board, 4, 3, { x: 3, y: 2 })).toEqual({ x: 450, y: 300 });
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/ui/fx/geometry.test.ts`
Expected: FAIL — `Error: Cannot find module './geometry' imported from '…/src/ui/fx/geometry.test.ts'`

- [ ] **Step 3: Реализовать `src/ui/fx/geometry.ts`**

```ts
import type { Cell } from '../../core/types';

export interface Point {
  x: number;
  y: number;
}

/** Прямоугольник на экране — подходит результат getBoundingClientRect(). */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export const boxCenter = (b: Box): Point => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 });

/** Центр клетки поля на экране: поле занимает box целиком, клеток cols × rows. */
export function cellCenter(board: Box, cols: number, rows: number, c: Cell): Point {
  return {
    x: board.left + ((c.x + 0.5) * board.width) / cols,
    y: board.top + ((c.y + 0.5) * board.height) / rows,
  };
}
```

- [ ] **Step 4: Запустить тест**

Run: `npm test -- src/ui/fx/geometry.test.ts`
Expected: PASS, 2 passed

- [ ] **Step 5: Создать `src/ui/ItemIcon.tsx`**

```tsx
import type { Item } from '../core/types';
import { letterInfo } from '../content/alphabet';
import { PICTURES } from '../theme/pony/pictures';
import { FLOWER_FILL } from '../theme/pony/Things';

export function PictureIcon({ letter }: { letter: string }) {
  const Pic = PICTURES[letterInfo(letter).picture];
  return (
    <svg className="slot__pic" viewBox="0 0 100 100" aria-hidden="true">
      <Pic />
    </svg>
  );
}

export function Dot({ fill }: { fill: string }) {
  return <span className="slot__dot" style={{ background: fill }} />;
}

/** Предмет в клеточке значка и в полёте к ней. */
export function ItemIcon({ item }: { item: Item }) {
  switch (item.kind) {
    case 'apple':
      return <>🍎</>;
    case 'flower':
      return <Dot fill={FLOWER_FILL[item.color]} />;
    case 'letter':
      return <span className="task__letter">{item.letter}</span>;
    case 'picture':
      return <PictureIcon letter={item.letter} />;
    case 'key':
      return <>🔑</>;
  }
}
```

- [ ] **Step 6: `TaskBadge` берёт значки из `ItemIcon` — в `src/ui/TaskBadge.tsx`**

Заменить:

```tsx
import type { Item, Task } from '../core/types';
import { colorsOf, hasKey } from '../core/tasks';
import { letterInfo } from '../content/alphabet';
import { PICTURES } from '../theme/pony/pictures';
import { FLOWER_FILL } from '../theme/pony/Things';
import { overflow } from './badge';
import { targetKey, type Target } from './fx/cues';
```

на:

```tsx
import type { Item, Task } from '../core/types';
import { colorsOf, hasKey } from '../core/tasks';
import { FLOWER_FILL } from '../theme/pony/Things';
import { overflow } from './badge';
import { Dot, ItemIcon, PictureIcon } from './ItemIcon';
import { targetKey, type Target } from './fx/cues';
```

Заменить:

```tsx
    </span>
  );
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
```

на:

```tsx
    </span>
  );
}
```

Заменить:

```tsx
}

/** Как лишний предмет выглядит в дополнительной клеточке. */
function ExtraIcon({ item }: { item: Item }) {
  switch (item.kind) {
    case 'apple':
      return <>🍎</>;
    case 'flower':
      return <Dot fill={FLOWER_FILL[item.color]} />;
    case 'letter':
      return <span className="task__letter">{item.letter}</span>;
    case 'picture':
      return <PictureIcon letter={item.letter} />;
    case 'key':
      return <>🔑</>;
  }
}

interface Props {
  task: Task;
```

на:

```tsx
}

interface Props {
  task: Task;
```

Заменить:

```tsx
        return (
          <Slot key={target} target={target} hot={hot} filled wrong={wrong}>
            <ExtraIcon item={item} />
          </Slot>
        );
```

на:

```tsx
        return (
          <Slot key={target} target={target} hot={hot} filled wrong={wrong}>
            <ItemIcon item={item} />
          </Slot>
        );
```

- [ ] **Step 7: Создать `src/ui/fx/FlyLayer.tsx`**

```tsx
import type { CSSProperties } from 'react';
import type { Item } from '../../core/types';
import { ItemIcon } from '../ItemIcon';
import type { Point } from './geometry';

/** Подобранный предмет летит с поля в клеточку значка (§4) — вместо голоса и «поп». */
export interface Flight {
  id: number;
  item: Item;
  from: Point;
  to: Point;
}

export function FlyLayer({ flights }: { flights: readonly Flight[] }) {
  return (
    <>
      {flights.map((f) => (
        <div
          key={f.id}
          className="flyer"
          aria-hidden="true"
          style={{ left: f.from.x, top: f.from.y, '--dx': `${f.to.x - f.from.x}px`, '--dy': `${f.to.y - f.from.y}px` } as CSSProperties}
        >
          <span className="flyer__item">
            <ItemIcon item={f.item} />
          </span>
          {[1, 2, 3].map((n) => (
            <span key={n} className={`flyer__spark flyer__spark--${n}`}>
              ✦
            </span>
          ))}
        </div>
      ))}
    </>
  );
}
```

- [ ] **Step 8: Полёт в `src/ui/LevelScreen.tsx`**

Обёртка `<div ref={badgeRef}>` вокруг значка и `ref` на поле нужны, чтобы взять координаты на экране.

Заменить:

```tsx
import { Controls, buttonOf } from './Controls';
import { impactOf, type Impact } from './fx/impact';
import { blame, type Target } from './fx/cues';
import { useFlash } from './fx/useFlash';
import { Confetti } from './fx/Confetti';
```

на:

```tsx
import { Controls, buttonOf } from './Controls';
import { impactOf, type Impact } from './fx/impact';
import { badgeTarget, blame, targetKey, type Target } from './fx/cues';
import { boxCenter, cellCenter, type Point } from './fx/geometry';
import { FlyLayer, type Flight } from './fx/FlyLayer';
import { useFlash } from './fx/useFlash';
import { Confetti } from './fx/Confetti';
```

Заменить:

```tsx

const STEP_MS = 500;
const PICKUP_MS = 200;
/** Сколько пони грустит после неудачи, прежде чем дорожку снова можно править. */
const SAD_MS = 1500;
```

на:

```tsx

const STEP_MS = 500;
/** Полёт подобранного предмета в клеточку значка; пони ждёт на клетке, пока он летит. */
const FLY_MS = 450;
/** Сколько пони грустит после неудачи, прежде чем дорожку снова можно править. */
const SAD_MS = 1500;
```

Заменить:

```tsx
  const [gateShake, flashGate] = useFlash<true>(400);
  const [blamed, flashBlame] = useFlash<Target>(SAD_MS);
  const [stars, setStars] = useState(0);
  const alive = useRef(true);
```

на:

```tsx
  const [gateShake, flashGate] = useFlash<true>(400);
  const [blamed, flashBlame] = useFlash<Target>(SAD_MS);
  const [flights, setFlights] = useState<Flight[]>([]);
  const flightId = useRef(0);
  const fieldRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const [stars, setStars] = useState(0);
  const alive = useRef(true);
```

Заменить:

```tsx
  }

  function resetRun() {
    setPonyAt(level.start);
```

на:

```tsx
  }

  /** Откуда и куда летит предмет: с его клетки поля в клеточку значка (лишний — в конец значка). */
  function flightOf(item: Item, before: readonly Item[]): Flight | null {
    const board = fieldRef.current?.querySelector('.board')?.getBoundingClientRect();
    const badge = badgeRef.current?.getBoundingClientRect();
    if (!board || !badge) return null;
    const from = cellCenter(board, level.cols, level.rows, item.at);
    const target = badgeTarget(level.task, before, item);
    const slot = target && badgeRef.current?.querySelector(`[data-target="${targetKey(target)}"]`);
    // Предмет, ненужный заданию, искрится на месте; лишний летит в конец значка, где появится красная клеточка.
    const to: Point = slot
      ? boxCenter(slot.getBoundingClientRect())
      : target
        ? { x: badge.left + badge.width, y: badge.top + badge.height / 2 }
        : from;
    return { id: ++flightId.current, item, from, to };
  }

  function resetRun() {
    setPonyAt(level.start);
```

Заменить:

```tsx
    setMood('idle');
    const events = run(level, validDirs);
    for (const e of events) {
      if (!alive.current) return;
```

на:

```tsx
    setMood('idle');
    const events = run(level, validDirs);
    const taken: Item[] = [];
    for (const e of events) {
      if (!alive.current) return;
```

Заменить:

```tsx
        await wait(STEP_MS);
      } else if (e.type === 'pickup') {
        setPicked((p) => new Set(p).add(key(e.item.at)));
        setGot((g) => [...g, e.item]);
        await wait(PICKUP_MS);
      }
    }
```

на:

```tsx
        await wait(STEP_MS);
      } else if (e.type === 'pickup') {
        // Предмет исчезает с поля и летит со звёздочками в клеточку значка; клеточка «пружинит», когда он долетел.
        const flight = flightOf(e.item, taken);
        taken.push(e.item);
        setPicked((p) => new Set(p).add(key(e.item.at)));
        if (flight) setFlights((f) => [...f, flight]);
        await wait(FLY_MS);
        if (!alive.current) return;
        if (flight) setFlights((f) => f.filter((x) => x.id !== flight.id));
        setGot((g) => [...g, e.item]);
      }
    }
```

Заменить:

```tsx
          🗺️
        </button>
        <TaskBadge task={level.task} locked={!!level.locked} got={got} blame={blamed?.value ?? null} />
      </header>
      <div className="level__field" style={{ '--cols': level.cols, '--rows': level.rows } as CSSProperties}>
        <Board
          level={level}
```

на:

```tsx
          🗺️
        </button>
        <div ref={badgeRef}>
          <TaskBadge task={level.task} locked={!!level.locked} got={got} blame={blamed?.value ?? null} />
        </div>
      </header>
      <div ref={fieldRef} className="level__field" style={{ '--cols': level.cols, '--rows': level.rows } as CSSProperties}>
        <Board
          level={level}
```

Заменить:

```tsx
        onTimes={(times) => apply({ type: 'times', times })}
      />
      {(phase === 'won' || phase === 'done') && <Confetti />}
      {phase === 'done' && (
```

на:

```tsx
        onTimes={(times) => apply({ type: 'times', times })}
      />
      <FlyLayer flights={flights} />
      {(phase === 'won' || phase === 'done') && <Confetti />}
      {phase === 'done' && (
```

- [ ] **Step 9: Стили в `src/styles.css`**

Заменить:

```css
.confetti__piece--strip { width: 6px; height: 18px; }
.salute .confetti__piece { width: 10px; height: 10px; border-radius: 50%; animation-name: salute; animation-duration: 1s; }
@keyframes drip {
  from { transform: translateY(0); opacity: 1; }
```

на:

```css
.confetti__piece--strip { width: 6px; height: 18px; }
.salute .confetti__piece { width: 10px; height: 10px; border-radius: 50%; animation-name: salute; animation-duration: 1s; }
@keyframes spring {
  0% { transform: scale(0.6); }
  50% { transform: scale(1.25); }
  75% { transform: scale(0.92); }
  100% { transform: scale(1); }
}
@keyframes fly {
  from { transform: translate(-50%, -50%) scale(1.3); }
  to { transform: translate(calc(var(--dx) - 50%), calc(var(--dy) - 50%)) scale(0.8); }
}
@keyframes twinkle {
  0%, 100% { transform: scale(0.4) rotate(0); opacity: 0.4; }
  50% { transform: scale(1.2) rotate(90deg); opacity: 1; }
}
.flyer { position: fixed; z-index: 5; pointer-events: none; transform: translate(-50%, -50%); animation: fly 0.45s ease-in both; }
.flyer__item {
  display: grid;
  place-items: center;
  min-width: 64px;
  height: 64px;
  padding: 0 6px;
  border-radius: 18px;
  background: #fff;
  font-size: 40px;
  box-shadow: 0 0 0 4px #fde68a;
}
.flyer__spark { position: absolute; color: #f59e0b; font-size: 22px; animation: twinkle 0.3s ease-in-out infinite; }
.flyer__spark--1 { left: -14px; top: -10px; }
.flyer__spark--2 { right: -16px; top: 4px; animation-delay: 0.1s; color: #f472b6; }
.flyer__spark--3 { left: 10px; bottom: -16px; animation-delay: 0.2s; color: #60a5fa; }
@keyframes drip {
  from { transform: translateY(0); opacity: 1; }
```

Заменить:

```css
  opacity: 0.55;
}
.slot--filled { opacity: 1; border-style: solid; background: #fff; animation: pop 0.3s; }
.slot--wrong { border-color: #f87171; background: #fee2e2; }
.slot__pic { width: 56px; height: 56px; }
```

на:

```css
  opacity: 0.55;
}
.slot--filled { opacity: 1; border-style: solid; background: #fff; animation: spring 0.45s; }
.slot--wrong { border-color: #f87171; background: #fee2e2; }
.slot__pic { width: 56px; height: 56px; }
```

Заменить:

```css
  .pony__tear { animation: none; }
  .pony--win { animation-name: hop; }
  .star--on { animation-name: fade-in; }
  .confetti__piece, .salute .confetti__piece {
```

на:

```css
  .pony__tear { animation: none; }
  .pony--win { animation-name: hop; }
  .slot--filled { animation-name: fade-in; }
  .flyer { animation-name: fade-out; }
  .flyer__spark { animation: none; }
  .star--on { animation-name: fade-in; }
  .confetti__piece, .salute .confetti__piece {
```

- [ ] **Step 10: Типы, тесты, сборка**

Run: `npx tsc --noEmit && npm test`
Expected: PASS, 528 passed

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat(ui): подобранный предмет летит в клеточку значка, клеточка пружинит"
```

---

### Task 8: Полянка подпрыгивает, ▶ мигает

**Files:**
- Modify: `src/theme/pony/Glade.tsx`, `src/ui/Board.tsx`, `src/ui/Controls.tsx`, `src/ui/LevelScreen.tsx`, `src/styles.css`

Спека §3.1: нажатие на полянку — вместо «А — арбуз» предмет подпрыгивает, у полянки следом подскакивают буква и картинка. §3.5: 💡 на готовой дорожке мигает ▶. CSS-анимация `transform` перебила бы атрибут `transform` SVG-группы, поэтому анимируются обёртки без собственного `transform`.

- [ ] **Step 1: Буква и картинка полянки — отдельные группы, в `src/theme/pony/Glade.tsx`**

Заменить:

```tsx
      {item.kind === 'letter' ? (
        <>
          <text x={36} y={64} textAnchor="middle" fontSize={42} fontWeight={800} fill="#7c3aed">
            {item.letter}
          </text>
          <g transform="translate(54 32) scale(0.36)">
            <Pic />
          </g>
        </>
      ) : (
        <g transform="translate(20 20) scale(0.6)">
          <Pic />
        </g>
      )}
```

на:

```tsx
      {item.kind === 'letter' ? (
        <>
          <text className="glade__letter" x={36} y={64} textAnchor="middle" fontSize={42} fontWeight={800} fill="#7c3aed">
            {item.letter}
          </text>
          <g className="glade__pic">
            <g transform="translate(54 32) scale(0.36)">
              <Pic />
            </g>
          </g>
        </>
      ) : (
        <g className="glade__pic">
          <g transform="translate(20 20) scale(0.6)">
            <Pic />
          </g>
        </g>
      )}
```

- [ ] **Step 2: Нажатый предмет подпрыгивает — в `src/ui/Board.tsx`**

Заменить:

```tsx
import type { Cell, Item, Level } from '../core/types';
import { key, move } from '../core/grid';
```

на:

```tsx
import { useState } from 'react';
import type { Cell, Item, Level } from '../core/types';
import { key, move } from '../core/grid';
```

Заменить:

```tsx
  const grid: Cell[] = [];
  for (let y = 0; y < level.rows; y++) for (let x = 0; x < level.cols; x++) grid.push({ x, y });

  return (
```

на:

```tsx
  const grid: Cell[] = [];
  for (let y = 0; y < level.rows; y++) for (let x = 0; x < level.cols; x++) grid.push({ x, y });
  /** Нажатый предмет подпрыгивает — вместо озвучки «А — арбуз» (§3.1). n перезапускает анимацию. */
  const [tapped, setTapped] = useState<{ at: string; n: number } | null>(null);
  const tap = (at: string) => setTapped((prev) => ({ at, n: (prev?.n ?? 0) + 1 }));

  return (
```

Заменить:

```tsx
      {level.items
        .filter((it) => !picked.has(key(it.at)))
        .map((it) => (
          <g key={key(it.at)} transform={place(it.at)}>
            <ItemSprite item={it} />
          </g>
        ))}
      <g transform={place(level.castle)}>
        <Castle size={CELL} />
```

на:

```tsx
      {level.items
        .filter((it) => !picked.has(key(it.at)))
        .map((it) => {
          const at = key(it.at);
          const bouncing = tapped?.at === at;
          return (
            <g key={at} transform={place(it.at)}>
              <g
                key={bouncing ? tapped.n : 0}
                className={bouncing ? 'board__item fx-bounce' : 'board__item'}
                onClick={() => tap(at)}
              >
                <ItemSprite item={it} />
              </g>
            </g>
          );
        })}
      <g transform={place(level.castle)}>
        <Castle size={CELL} />
```

- [ ] **Step 3: Мигание ▶ — в `src/ui/Controls.tsx`**

Заменить:

```tsx
  shakeId: number;
  undoPulse: boolean;
  /** На уровне есть блок 🔁 (§3.4). */
  repeatAllowed: boolean;
```

на:

```tsx
  shakeId: number;
  undoPulse: boolean;
  /** Мигает ▶ — подсказка «дорожка готова, запускай» (§3.5). */
  goPulse: boolean;
  /** На уровне есть блок 🔁 (§3.4). */
  repeatAllowed: boolean;
```

Заменить:

```tsx
  shakeId,
  undoPulse,
  repeatAllowed,
  repeatOpen,
```

на:

```tsx
  shakeId,
  undoPulse,
  goPulse,
  repeatAllowed,
  repeatOpen,
```

Заменить:

```tsx
        ))}
      </div>
      <button className="btn btn--go" disabled={disabled} onClick={onGo} aria-label="Поехали">
        ▶
      </button>
```

на:

```tsx
        ))}
      </div>
      <button className={goPulse ? 'btn btn--go btn--pulse' : 'btn btn--go'} disabled={disabled} onClick={onGo} aria-label="Поехали">
        ▶
      </button>
```

- [ ] **Step 4: Подсказка «дорожка готова» — в `src/ui/LevelScreen.tsx`**

Заменить:

```tsx
  const [undoPulse, setUndoPulse] = useState(false);
  const [repeatPulse, setRepeatPulse] = useState(false);
  /** Удар — вместо звука «бум»: трясётся кнопка, у края дорожки вспыхивает звёздочка (§3.2). */
  const [shake, shakeButton] = useFlash<string>(400);
```

на:

```tsx
  const [undoPulse, setUndoPulse] = useState(false);
  const [repeatPulse, setRepeatPulse] = useState(false);
  const [goPulse, setGoPulse] = useState(false);
  /** Удар — вместо звука «бум»: трясётся кнопка, у края дорожки вспыхивает звёздочка (§3.2). */
  const [shake, shakeButton] = useFlash<string>(400);
```

Заменить:

```tsx
    setUndoPulse(false);
    setRepeatPulse(false);
  }
```

на:

```tsx
    setUndoPulse(false);
    setRepeatPulse(false);
    setGoPulse(false);
  }
```

Заменить:

```tsx
      setHintCell(h.remove > 0 ? h.cell : null);
      setUndoPulse(true);
    }
  }
```

на:

```tsx
      setHintCell(h.remove > 0 ? h.cell : null);
      setUndoPulse(true);
    } else {
      // Дорожка уже правильная — мигает ▶.
      setGoPulse(true);
    }
  }
```

Заменить:

```tsx
        shakeId={shake?.n ?? 0}
        undoPulse={undoPulse}
        repeatAllowed={!!level.allowRepeat}
        repeatOpen={editor.open}
```

на:

```tsx
        shakeId={shake?.n ?? 0}
        undoPulse={undoPulse}
        goPulse={goPulse}
        repeatAllowed={!!level.allowRepeat}
        repeatOpen={editor.open}
```

- [ ] **Step 5: Стили в `src/styles.css`**

Заменить:

```css
.flyer__spark--2 { right: -16px; top: 4px; animation-delay: 0.1s; color: #f472b6; }
.flyer__spark--3 { left: 10px; bottom: -16px; animation-delay: 0.2s; color: #60a5fa; }
@keyframes drip {
  from { transform: translateY(0); opacity: 1; }
```

на:

```css
.flyer__spark--2 { right: -16px; top: 4px; animation-delay: 0.1s; color: #f472b6; }
.flyer__spark--3 { left: 10px; bottom: -16px; animation-delay: 0.2s; color: #60a5fa; }
@keyframes bounce {
  0%, 100% { transform: translateY(0) scale(1, 1); }
  20% { transform: translateY(0) scale(1.1, 0.88); }
  50% { transform: translateY(-14px) scale(0.94, 1.08); }
  80% { transform: translateY(0) scale(1.04, 0.96); }
}
@keyframes bounce-pop {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.3); }
}
@keyframes drip {
  from { transform: translateY(0); opacity: 1; }
```

Заменить:

```css
  height: calc(var(--cell) * var(--rows));
}
.board__pony { transition: transform 0.45s ease-in-out; }
.board__hint { fill: none; stroke: #f59e0b; stroke-width: 6; stroke-dasharray: 12 10; }
```

на:

```css
  height: calc(var(--cell) * var(--rows));
}
.board__item { cursor: pointer; }
.fx-bounce { transform-box: fill-box; transform-origin: center bottom; animation: bounce 0.5s ease-out; }
.fx-bounce .glade__letter, .fx-bounce .glade__pic { transform-box: fill-box; transform-origin: center; animation: bounce-pop 0.45s ease-out 0.1s both; }
.fx-bounce .glade__pic { animation-delay: 0.25s; }
.board__pony { transition: transform 0.45s ease-in-out; }
.board__hint { fill: none; stroke: #f59e0b; stroke-width: 6; stroke-dasharray: 12 10; }
```

Заменить:

```css
  .flyer { animation-name: fade-out; }
  .flyer__spark { animation: none; }
  .star--on { animation-name: fade-in; }
  .confetti__piece, .salute .confetti__piece {
```

на:

```css
  .flyer { animation-name: fade-out; }
  .flyer__spark { animation: none; }
  .fx-bounce { animation-name: blink-soft; }
  .fx-bounce .glade__letter, .fx-bounce .glade__pic { animation: none; }
  .star--on { animation-name: fade-in; }
  .confetti__piece, .salute .confetti__piece {
```

- [ ] **Step 6: Типы, тесты, сборка**

Run: `npx tsc --noEmit && npm test`
Expected: PASS, 528 passed

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(ui): нажатая полянка подпрыгивает, на готовой дорожке мигает ▶"
```

---

## Часть 2. Слоговая поляна

---

### Task 9: Правила слогов

**Files:**
- Create: `src/content/syllables.ts`, `src/content/syllables.test.ts`

Спека §4.5: слог для слияния — протяжная согласная (её можно тянуть: «Ммм-А»), затем гласная. Взрывные К, Т и неизвестные буквы не подходят.

- [ ] **Step 1: Написать падающий тест `src/content/syllables.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { CONTINUANTS, VOWELS, isSyllable } from './syllables';
import { letterInfo } from './alphabet';

describe('syllables', () => {
  it('takes consonants and vowels only from districts 1–5', () => {
    for (const l of [...CONTINUANTS, ...VOWELS]) expect(letterInfo(l).district).toBeLessThanOrEqual(5);
  });

  it('accepts a drawn-out consonant followed by a vowel', () => {
    for (const s of ['МА', 'МУ', 'МО', 'СА', 'ША', 'ЛУ', 'НА', 'ЛИ', 'ХО', 'РЫ']) expect(isSyllable(s), s).toBe(true);
  });

  it('rejects plosives, unknown letters, wrong order and wrong length', () => {
    for (const s of ['КА', 'ТО', 'БА', 'АМ', 'АО', 'МН', 'М', 'МАМ', '']) expect(isSyllable(s), s).toBe(false);
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/content/syllables.test.ts`
Expected: FAIL — `Error: Cannot find module './syllables' imported from '…/src/content/syllables.test.ts'`

- [ ] **Step 3: Реализовать `src/content/syllables.ts`**

```ts
/**
 * Согласные, которые можно тянуть: «Ммм-А» сливается в слог без паузы (§4.5).
 * Взрывные К и Т в слогах не участвуют.
 */
export const CONTINUANTS: readonly string[] = ['М', 'Н', 'Л', 'Р', 'С', 'Ш', 'Х'];

/** Гласные районов 1–5. */
export const VOWELS: readonly string[] = ['А', 'У', 'О', 'Ы', 'Э', 'И'];

/** Слог для слияния (§4.5): протяжная согласная, затем гласная. */
export function isSyllable(s: string): boolean {
  return s.length === 2 && CONTINUANTS.includes(s[0]) && VOWELS.includes(s[1]);
}
```

- [ ] **Step 4: Запустить тест**

Run: `npm test -- src/content/syllables.test.ts`
Expected: PASS, 3 passed

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(content): правила слогов — протяжная согласная и гласная"
```

---

### Task 10: Ядро и значок — «принеси слог» и «прочитай слово»

**Files:**
- Modify: `src/core/types.ts`, `src/core/tasks.ts`, `src/core/need.ts`, `src/core/tasks.test.ts`, `src/core/need.test.ts`, `src/core/solver.test.ts`, `src/ui/badge.ts`, `src/ui/badge.test.ts`, `src/ui/fx/cues.ts`, `src/ui/fx/cues.test.ts`

Новые задания и предмет-плашка проходят через всю логику: проверку задания, оценки решателя, лишние клеточки значка и клеточки анимаций. Всё в одной задаче, потому что `overflow()` и `slotsOf()`/`blame()` перебирают задания исчерпывающим `switch` — без новых веток `tsc` не соберётся.

- [ ] **Step 1: Дописать падающие тесты ядра**

В конец `src/core/tasks.test.ts`:

Заменить:

```ts
    expect(checkLevel({ task: { type: 'reach' } }, [])).toEqual({ ok: true });
  });
});
```

на:

```ts
    expect(checkLevel({ task: { type: 'reach' } }, [])).toEqual({ ok: true });
  });
});

describe('syllable', () => {
  const task: Task = { type: 'syllable', syllable: 'МА' };
  it('needs the consonant, then the vowel, and nothing extra', () => {
    expect(checkTask(task, [letter('М'), letter('А')])).toEqual({ ok: true });
    expect(checkTask(task, [letter('А'), letter('М')])).toEqual({
      ok: false,
      reason: { kind: 'wrongWord', got: 'АМ', want: 'МА' },
    });
    expect(checkTask(task, [letter('М'), letter('О')])).toEqual({
      ok: false,
      reason: { kind: 'wrongWord', got: 'МО', want: 'МА' },
    });
    expect(checkTask(task, [letter('М'), letter('А'), letter('А')])).toEqual({
      ok: false,
      reason: { kind: 'wrongWord', got: 'МАА', want: 'МА' },
    });
  });
  it('is viable while the letters are a prefix of the syllable', () => {
    expect(prefixViable(task, [letter('М')])).toBe(true);
    expect(prefixViable(task, [letter('А')])).toBe(false);
  });
});

describe('readWord', () => {
  const task: Task = { type: 'readWord', syllables: ['ЛУ', 'НА'] };
  const plate = (s: string): Item => ({ kind: 'syllable', at, syllable: s });
  it('needs the plates in order, exactly', () => {
    expect(checkTask(task, [plate('ЛУ'), plate('НА')])).toEqual({ ok: true });
    expect(checkTask(task, [plate('НА'), plate('ЛУ')])).toEqual({
      ok: false,
      reason: { kind: 'wrongSyllables', got: ['НА', 'ЛУ'], want: ['ЛУ', 'НА'] },
    });
    expect(checkTask(task, [plate('ЛУ')])).toEqual({
      ok: false,
      reason: { kind: 'wrongSyllables', got: ['ЛУ'], want: ['ЛУ', 'НА'] },
    });
    expect(checkTask(task, [plate('ЛУ'), plate('НА'), plate('НА')])).toEqual({
      ok: false,
      reason: { kind: 'wrongSyllables', got: ['ЛУ', 'НА', 'НА'], want: ['ЛУ', 'НА'] },
    });
  });
  it('ignores other items', () => {
    expect(checkTask(task, [plate('ЛУ'), apple, plate('НА')])).toEqual({ ok: true });
  });
  it('is viable while the plates are a prefix of the word', () => {
    expect(prefixViable(task, [plate('ЛУ')])).toBe(true);
    expect(prefixViable(task, [plate('НА')])).toBe(false);
    expect(prefixViable(task, [plate('ЛУ'), plate('НА'), plate('НА')])).toBe(false);
  });
});
```

В конец `src/core/need.test.ts`:

Заменить:

```ts
    expect(need(level, [keyItem]).bound(at(0, 1), [])).toBe(3);
  });
});
```

на:

```ts
    expect(need(level, [keyItem]).bound(at(0, 1), [])).toBe(3);
  });
});

describe('need for syllables', () => {
  it('treats a letter outside the syllable as a wall', () => {
    const level = makeLevel({ task: { type: 'syllable', syllable: 'МА' } });
    const a: Item = { kind: 'letter', at: at(1, 0), letter: 'А' };
    const o: Item = { kind: 'letter', at: at(1, 2), letter: 'О' };
    expect(need(level, []).wall(o)).toBe(true);
    expect(need(level, []).useful(a)).toBe(true);
  });

  it('bounds a word of plates by the chain of its plates', () => {
    // Старт (0,1), замок (3,1). ЛУ на (1,0), НА на (2,2): 2 + 3 + 2 = 7 шагов минимум.
    const level = makeLevel({ task: { type: 'readWord', syllables: ['ЛУ', 'НА'] } });
    const lu: Item = { kind: 'syllable', at: at(1, 0), syllable: 'ЛУ' };
    const na: Item = { kind: 'syllable', at: at(2, 2), syllable: 'НА' };
    expect(need(level, []).bound(at(0, 1), [lu, na])).toBe(7);
    expect(need(level, []).bound(at(0, 1), [lu])).toBe(Infinity);
  });

  it('turns a plate into a wall once the word no longer needs it', () => {
    const level = makeLevel({ task: { type: 'readWord', syllables: ['ЛУ', 'НА'] } });
    const lu: Item = { kind: 'syllable', at: at(1, 0), syllable: 'ЛУ' };
    expect(need(level, [lu]).wall({ ...lu, at: at(2, 0) })).toBe(true);
    expect(need(level, [lu]).useful({ kind: 'syllable', at: at(2, 2), syllable: 'НА' })).toBe(true);
  });
});
```

В конец `src/core/solver.test.ts`:

Заменить:

```ts
    expect(hint(locked, [])).toEqual({ kind: 'step', dir: 'down' });
  });
});
```

на:

```ts
    expect(hint(locked, [])).toEqual({ kind: 'step', dir: 'down' });
  });
});

describe('solve syllables', () => {
  // Гласная (или вторая плашка) лежит на прямой (1,1), первая — над ней (1,0): прямо идти нельзя.
  it('takes the consonant before the vowel', () => {
    const level = makeLevel({
      items: [
        { kind: 'letter', at: { x: 1, y: 1 }, letter: 'А' },
        { kind: 'letter', at: { x: 1, y: 0 }, letter: 'М' },
      ],
      task: { type: 'syllable', syllable: 'МА' },
    });
    expect(solve(level)).toEqual(['up', 'right', 'down', 'right', 'right']);
  });

  it('reads the plates in order', () => {
    const level = makeLevel({
      items: [
        { kind: 'syllable', at: { x: 1, y: 1 }, syllable: 'НА' },
        { kind: 'syllable', at: { x: 1, y: 0 }, syllable: 'ЛУ' },
      ],
      task: { type: 'readWord', syllables: ['ЛУ', 'НА'] },
    });
    expect(solve(level)).toEqual(['up', 'right', 'down', 'right', 'right']);
  });
});
```

- [ ] **Step 2: Убедиться, что тесты падают**

Run: `npm test -- src/core`
Expected: FAIL, 10 failed | 122 passed — например:
- `tasks.test.ts > syllable > needs the consonant, then the vowel, and nothing extra` — `AssertionError: expected undefined to deeply equal { ok: true }`
- `need.test.ts > need for syllables > treats a letter outside the syllable as a wall` — `TypeError: Cannot read properties of undefined (reading 'wall')`
- `solver.test.ts > solve syllables > takes the consonant before the vowel` — `AssertionError: expected null to deeply equal [ Array(5) ]`

- [ ] **Step 3: Типы — в `src/core/types.ts`**

Заменить:

```ts
  | { kind: 'apple'; at: Cell }
  | { kind: 'flower'; at: Cell; color: Color }
  | { kind: 'key'; at: Cell };

export type Task =
```

на:

```ts
  | { kind: 'apple'; at: Cell }
  | { kind: 'flower'; at: Cell; color: Color }
  | { kind: 'key'; at: Cell }
  /** Плашка-склад со слогом «ЛУ» (§4.5). */
  | { kind: 'syllable'; at: Cell; syllable: string };

export type Task =
```

Заменить:

```ts
  | { type: 'countApples'; count: number }
  /** colors — весь узор; последний цвет над замком показан «?», его надо догадаться взять. */
  | { type: 'pattern'; colors: Color[] };

export interface Level {
```

на:

```ts
  | { type: 'countApples'; count: number }
  /** colors — весь узор; последний цвет над замком показан «?», его надо догадаться взять. */
  | { type: 'pattern'; colors: Color[] }
  /** «Принеси слог»: согласная, потом гласная, без лишних букв (§4.5). */
  | { type: 'syllable'; syllable: string }
  /** «Прочитай слово»: плашки-склады по порядку; картинка слова — в контенте (§4.5). */
  | { type: 'readWord'; syllables: string[] };

export interface Level {
```

- [ ] **Step 4: Проверка заданий — в `src/core/tasks.ts`**

Заменить:

```ts
  | { kind: 'wrongCount'; got: number; want: number }
  | { kind: 'wrongPattern'; want: Color[] }
  | { kind: 'locked' };
```

на:

```ts
  | { kind: 'wrongCount'; got: number; want: number }
  | { kind: 'wrongPattern'; want: Color[] }
  | { kind: 'wrongSyllables'; got: string[]; want: string[] }
  | { kind: 'locked' };
```

Заменить:

```ts
}

export function checkTask(task: Task, items: readonly Item[]): Verdict {
  switch (task.type) {
```

на:

```ts
}

export function syllablesOf(items: readonly Item[]): string[] {
  return items.flatMap((i) => (i.kind === 'syllable' ? [i.syllable] : []));
}

/** Буквы, которые задание собирает по порядку: слово или слог; null — задание не про порядок букв. */
export function letterSequence(task: Task): string | null {
  return task.type === 'buildWord' ? task.word : task.type === 'syllable' ? task.syllable : null;
}

const startsWith = <T>(whole: readonly T[], part: readonly T[]) =>
  part.length <= whole.length && part.every((x, i) => x === whole[i]);

export function checkTask(task: Task, items: readonly Item[]): Verdict {
  switch (task.type) {
```

Заменить:

```ts
      return wrong !== undefined ? fail({ kind: 'wrongPicture', got: wrong, want: task.letter }) : OK;
    }
    case 'buildWord': {
      const got = lettersOf(items, 'letter').join('');
      return got === task.word ? OK : fail({ kind: 'wrongWord', got, want: task.word });
    }
    case 'countApples': {
```

на:

```ts
      return wrong !== undefined ? fail({ kind: 'wrongPicture', got: wrong, want: task.letter }) : OK;
    }
    case 'buildWord':
    case 'syllable': {
      const want = letterSequence(task) ?? '';
      const got = lettersOf(items, 'letter').join('');
      return got === want ? OK : fail({ kind: 'wrongWord', got, want });
    }
    case 'readWord': {
      const got = syllablesOf(items);
      const same = got.length === task.syllables.length && startsWith(task.syllables, got);
      return same ? OK : fail({ kind: 'wrongSyllables', got, want: task.syllables });
    }
    case 'countApples': {
```

Заменить:

```ts
      return lettersOf(items, 'picture').every((l) => l === task.letter);
    case 'buildWord':
      return task.word.startsWith(lettersOf(items, 'letter').join(''));
    case 'countApples':
      return items.filter((i) => i.kind === 'apple').length <= task.count;
```

на:

```ts
      return lettersOf(items, 'picture').every((l) => l === task.letter);
    case 'buildWord':
    case 'syllable':
      return (letterSequence(task) ?? '').startsWith(lettersOf(items, 'letter').join(''));
    case 'readWord':
      return startsWith(task.syllables, syllablesOf(items));
    case 'countApples':
      return items.filter((i) => i.kind === 'apple').length <= task.count;
```

- [ ] **Step 5: Оценки решателя — в `src/core/need.ts`**

Заменить:

```ts
import type { Cell, Item, Level } from './types';
import { manhattan } from './grid';
import { colorsOf, hasKey } from './tasks';

/** Что ещё нужно уровню при уже собранных предметах — для отсечений в решателе. */
```

на:

```ts
import type { Cell, Item, Level } from './types';
import { manhattan } from './grid';
import { colorsOf, hasKey, letterSequence, syllablesOf } from './tasks';

/** Что ещё нужно уровню при уже собранных предметах — для отсечений в решателе. */
```

Заменить:

```ts
      };
    }
    case 'buildWord': {
      const rest = [...t.word.slice(got.filter((i) => i.kind === 'letter').length)];
      const isLetter = (it: Item): it is Extract<Item, { kind: 'letter' }> => it.kind === 'letter';
      return {
```

на:

```ts
      };
    }
    case 'buildWord':
    case 'syllable': {
      const rest = [...(letterSequence(t) ?? '').slice(got.filter((i) => i.kind === 'letter').length)];
      const isLetter = (it: Item): it is Extract<Item, { kind: 'letter' }> => it.kind === 'letter';
      return {
```

Заменить:

```ts
        useful: (it) => isLetter(it) && rest.includes(it.letter),
        bound: sequenceBound(rest, (it, ch) => isLetter(it) && it.letter === ch, castle),
      };
    }
```

на:

```ts
        useful: (it) => isLetter(it) && rest.includes(it.letter),
        bound: sequenceBound(rest, (it, ch) => isLetter(it) && it.letter === ch, castle),
      };
    }
    case 'readWord': {
      const rest = t.syllables.slice(syllablesOf(got).length);
      const isPlate = (it: Item): it is Extract<Item, { kind: 'syllable' }> => it.kind === 'syllable';
      return {
        wall: (it) => isPlate(it) && !rest.includes(it.syllable),
        useful: (it) => isPlate(it) && rest.includes(it.syllable),
        bound: sequenceBound(rest, (it, s) => isPlate(it) && it.syllable === s, castle),
      };
    }
```

- [ ] **Step 6: Запустить тесты ядра**

Run: `npm test -- src/core`
Expected: PASS, 132 passed (11 файлов). `npx tsc --noEmit` пока падает: `src/ui/badge.ts(16,61)`, `src/ui/fx/cues.ts(12,31)` и `(52,74)` — `error TS2366: Function lacks ending return statement and return type does not include 'undefined'`. Это закрывают шаги 9–10.

- [ ] **Step 7: Дописать падающие тесты значка**

В `src/ui/badge.test.ts`:

Заменить:

```ts
  });

  it('ignores items the task does not care about', () => {
    expect(overflow({ type: 'reach' }, [apple, letter('А')])).toEqual([]);
```

на:

```ts
  });

  it('shows letters beyond a syllable and plates beyond a word as wrong extras', () => {
    expect(overflow({ type: 'syllable', syllable: 'МА' }, ['М', 'А', 'О'].map(letter))).toEqual([
      { item: letter('О'), wrong: true },
    ]);
    const plate = (s: string): Item => ({ kind: 'syllable', at, syllable: s });
    expect(overflow({ type: 'readWord', syllables: ['МА', 'МА'] }, [plate('МА'), plate('МА')])).toEqual([]);
    expect(overflow({ type: 'readWord', syllables: ['ЛИ', 'СА'] }, ['ЛИ', 'СА', 'ЛУ'].map(plate))).toEqual([
      { item: plate('ЛУ'), wrong: true },
    ]);
  });

  it('ignores items the task does not care about', () => {
    expect(overflow({ type: 'reach' }, [apple, letter('А')])).toEqual([]);
```

В `src/ui/fx/cues.test.ts`:

Заменить:

```ts
import { describe, it, expect } from 'vitest';
import { badgeTarget, blame, targetKey } from './cues';
import type { Item } from '../../core/types';

const at = { x: 0, y: 0 };
const apple: Item = { kind: 'apple', at };
```

на:

```ts
import { describe, it, expect } from 'vitest';
import { badgeTarget, blame, mergesInto, targetKey } from './cues';
import type { Item, Task } from '../../core/types';
import type { Reason } from '../../core/tasks';

const at = { x: 0, y: 0 };
const apple: Item = { kind: 'apple', at };
```

Заменить:

```ts
const letter = (l: string): Item => ({ kind: 'letter', at, letter: l });
const picture = (l: string): Item => ({ kind: 'picture', at, letter: l });
const flower = (color: 'red' | 'blue'): Item => ({ kind: 'flower', at, color });

describe('badgeTarget: where a picked item flies', () => {
  it('fills word slots in order, then extra cells', () => {
```

на:

```ts
const letter = (l: string): Item => ({ kind: 'letter', at, letter: l });
const picture = (l: string): Item => ({ kind: 'picture', at, letter: l });
const flower = (color: 'red' | 'blue'): Item => ({ kind: 'flower', at, color });
const plate = (s: string): Item => ({ kind: 'syllable', at, syllable: s });

describe('badgeTarget: where a picked item flies', () => {
  it('fills word slots in order, then extra cells', () => {
```

Заменить:

```ts
    expect(targetKey({ kind: 'lock' })).toBe('lock');
  });
});
```

на:

```ts
    expect(targetKey({ kind: 'lock' })).toBe('lock');
  });
});

describe('syllables on the badge', () => {
  it('puts syllable letters and word plates into their slots', () => {
    expect(badgeTarget({ type: 'syllable', syllable: 'МА' }, [letter('М')], letter('А'))).toEqual({ kind: 'slot', index: 1 });
    expect(badgeTarget({ type: 'readWord', syllables: ['ЛУ', 'НА'] }, [plate('ЛУ')], plate('НА'))).toEqual({
      kind: 'slot',
      index: 1,
    });
    expect(badgeTarget({ type: 'readWord', syllables: ['ЛУ', 'НА'] }, [], letter('А'))).toBeNull();
  });

  it('blinks the first wrong plate or the extra one', () => {
    const want = ['ЛИ', 'СА'];
    const task: Task = { type: 'readWord', syllables: want };
    const reason = (got: string[]): Reason => ({ kind: 'wrongSyllables', got, want });
    expect(blame(task, [plate('ЛУ')], reason(['ЛУ']))).toEqual({ kind: 'slot', index: 0 });
    expect(blame(task, [plate('ЛИ')], reason(['ЛИ']))).toEqual({ kind: 'slot', index: 1 });
    expect(blame(task, ['ЛИ', 'СА', 'ЛУ'].map(plate), reason(['ЛИ', 'СА', 'ЛУ']))).toEqual({ kind: 'extra', index: 0 });
  });

  it('blinks the wrong vowel of a syllable', () => {
    const task = { type: 'syllable', syllable: 'МА' } as const;
    expect(blame(task, [letter('М'), letter('О')], { kind: 'wrongWord', got: 'МО', want: 'МА' })).toEqual({
      kind: 'slot',
      index: 1,
    });
  });
});

describe('mergesInto', () => {
  const task = { type: 'syllable', syllable: 'МА' } as const;
  it('merges the letters into a plate when the vowel completes the syllable', () => {
    expect(mergesInto(task, [letter('М')], letter('А'))).toBe('МА');
  });

  it('does not merge a wrong or an unfinished syllable', () => {
    expect(mergesInto(task, [], letter('М'))).toBeNull();
    expect(mergesInto(task, [letter('М')], letter('О'))).toBeNull();
    expect(mergesInto(task, [letter('А')], letter('М'))).toBeNull();
    expect(mergesInto({ type: 'buildWord', word: 'МА' }, [letter('М')], letter('А'))).toBeNull();
  });
});
```

- [ ] **Step 8: Убедиться, что тесты падают**

Run: `npm test -- src/ui`
Expected: FAIL, 5 failed | 28 passed — например `TypeError: (0 , mergesInto) is not a function` и `AssertionError: expected null to deeply equal { kind: 'slot', index: 1 }`

- [ ] **Step 9: Лишние клеточки — в `src/ui/badge.ts`**

Заменить:

```ts
import type { Item, Task } from '../core/types';

/** Лишний подобранный предмет: для него на значке задания появляется дополнительная клеточка. */
```

на:

```ts
import type { Item, Task } from '../core/types';
import { letterSequence } from '../core/tasks';

/** Лишний подобранный предмет: для него на значке задания появляется дополнительная клеточка. */
```

Заменить:

```ts
/**
 * Предметы, которым на значке не хватило клеточек: яблочки сверх счёта, цветочки сверх узора,
 * буквы сверх слова, вторая и следующие буквы или картинки (§4).
 */
export function overflow(task: Task, got: readonly Item[]): Extra[] {
```

на:

```ts
/**
 * Предметы, которым на значке не хватило клеточек: яблочки сверх счёта, цветочки сверх узора,
 * буквы сверх слова или слога, плашки сверх слова, вторая и следующие буквы или картинки (§4).
 */
export function overflow(task: Task, got: readonly Item[]): Extra[] {
```

Заменить:

```ts
    }
    case 'buildWord':
      return all(got.filter((i) => i.kind === 'letter').slice(task.word.length));
    case 'countApples':
      return all(got.filter((i) => i.kind === 'apple').slice(task.count));
```

на:

```ts
    }
    case 'buildWord':
    case 'syllable':
      return all(got.filter((i) => i.kind === 'letter').slice((letterSequence(task) ?? '').length));
    case 'readWord':
      return all(got.filter((i) => i.kind === 'syllable').slice(task.syllables.length));
    case 'countApples':
      return all(got.filter((i) => i.kind === 'apple').slice(task.count));
```

- [ ] **Step 10: Клеточки анимаций и слияние — в `src/ui/fx/cues.ts`**

Заменить:

```ts
    case 'buildWord':
      return { kind: 'letter', count: task.word.length };
    case 'countApples':
      return { kind: 'apple', count: task.count };
```

на:

```ts
    case 'buildWord':
      return { kind: 'letter', count: task.word.length };
    case 'syllable':
      return { kind: 'letter', count: task.syllable.length };
    case 'readWord':
      return { kind: 'syllable', count: task.syllables.length };
    case 'countApples':
      return { kind: 'apple', count: task.count };
```

Заменить:

```ts
    case 'wrongPattern':
      return slotOr(firstMismatch(colorsOf(got), reason.want), reason.want.length);
  }
}
```

на:

```ts
    case 'wrongPattern':
      return slotOr(firstMismatch(colorsOf(got), reason.want), reason.want.length);
    case 'wrongSyllables':
      return slotOr(firstMismatch(reason.got, reason.want), reason.want.length);
  }
}

/**
 * «Принеси слог» (§4.5): гласная, подобранная сразу после нужной согласной, складывает слог —
 * буквы съезжаются в плашку. Возвращает слог плашки или null, если слияния нет.
 */
export function mergesInto(task: Task, before: readonly Item[], item: Item): string | null {
  if (task.type !== 'syllable' || item.kind !== 'letter') return null;
  const letters = [...before, item].flatMap((i) => (i.kind === 'letter' ? [i.letter] : [])).join('');
  return letters === task.syllable ? task.syllable : null;
}
```

- [ ] **Step 11: Типы, тесты, сборка**

Run: `npx tsc --noEmit && npm test`
Expected: PASS, 547 passed

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`). Уровней с плашками ещё нет, игра прежняя.

- [ ] **Step 12: Commit**

```bash
git add -A
git commit -m "feat(core): задания «принеси слог» и «прочитай слово», плашка-склад"
```

---

### Task 11: Плашки, картинки слов, значок слога и слова

**Files:**
- Create: `src/content/words.ts`, `src/content/words.test.ts`, `src/theme/pony/Plate.tsx`
- Modify: `src/content/alphabet.ts`, `src/theme/pony/pictures.tsx`, `src/ui/ItemIcon.tsx`, `src/ui/Board.tsx`, `src/ui/TaskBadge.tsx`, `src/styles.css`

Плашка-склад на поле — цветной брусочек со слогом (цвет по гласной). На значке «принеси слог» — плашка с двумя бледными клеточками, после слияния — одна плашка; на значке «прочитай слово» — картинка, под ней бледные плашки. Две новые картинки без текста: мама (сердечко, мама обнимает малыша) и лиса.

- [ ] **Step 1: Написать падающий тест `src/content/words.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { WORD_PICTURES, wordPicture } from './words';
import { PICTURES } from '../theme/pony/pictures';

describe('words', () => {
  it('has a picture for every word read from plates', () => {
    expect(wordPicture('ЛУНА')).toBe('moon');
    expect(wordPicture('МАМА')).toBe('mama');
    expect(wordPicture('ЛИСА')).toBe('fox');
    for (const id of Object.values(WORD_PICTURES)) expect(PICTURES[id], id).toBeTypeOf('function');
  });

  it('throws on a word without a picture', () => {
    expect(() => wordPicture('КОТ')).toThrow();
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/content/words.test.ts`
Expected: FAIL — `Error: Cannot find module './words' imported from '…/src/content/words.test.ts'`

- [ ] **Step 3: Создать `src/content/words.ts`**

```ts
import type { PictureId } from './alphabet';

/** Картинки слов «прочитай слово» (§4.5): картинка видна на значке, слово складывается из плашек под ней. */
export const WORD_PICTURES: Record<string, PictureId> = {
  МАМА: 'mama',
  ЛУНА: 'moon',
  ЛИСА: 'fox',
};

export function wordPicture(word: string): PictureId {
  const id = WORD_PICTURES[word];
  if (!id) throw new Error(`No picture for word: ${word}`);
  return id;
}
```

- [ ] **Step 4: Картинки мамы и лисы — в `src/content/alphabet.ts` и `src/theme/pony/pictures.tsx`**

В `src/content/alphabet.ts`:

Заменить:

```ts
  | 'watermelon' | 'duck' | 'cloud' | 'cheese' | 'eskimo'
  | 'ball' | 'sun' | 'hamster' | 'balloon' | 'moon'
  | 'note' | 'fish' | 'cat' | 'cake' | 'needle';

export interface LetterInfo {
```

на:

```ts
  | 'watermelon' | 'duck' | 'cloud' | 'cheese' | 'eskimo'
  | 'ball' | 'sun' | 'hamster' | 'balloon' | 'moon'
  | 'note' | 'fish' | 'cat' | 'cake' | 'needle'
  /** Картинки слов района 6 (§4.5), не букв. */
  | 'mama' | 'fox';

export interface LetterInfo {
```

В `src/theme/pony/pictures.tsx`:

Заменить:

```tsx
}

export const PICTURES: Record<PictureId, ComponentType> = {
  watermelon: Watermelon,
```

на:

```tsx
}

/** «Мама»: сердечко, в нём мама обнимает малыша. Своя картинка, без текста. */
function Mama() {
  return (
    <g>
      <path
        d="M50 92 C 18 72, 4 52, 10 32 C 16 14, 40 10, 50 28 C 60 10, 84 14, 90 32 C 96 52, 82 72, 50 92 Z"
        fill="#fbcfe8"
        stroke="#f472b6"
        strokeWidth={3}
      />
      <path d="M26 78 C 26 56, 52 50, 56 68 L 54 80 Z" fill="#c084fc" />
      <circle cx={40} cy={40} r={10} fill="#fde68a" />
      <path d="M29 42 C 26 24, 54 22, 51 40 C 48 32, 36 30, 29 42 Z" fill="#a16207" />
      <circle cx={37} cy={42} r={1.6} fill="#1f2937" />
      <circle cx={44} cy={42} r={1.6} fill="#1f2937" />
      <path d="M50 78 C 50 64, 70 62, 72 76 Z" fill="#60a5fa" />
      <circle cx={62} cy={56} r={8} fill="#fde68a" />
      <circle cx={60} cy={56} r={1.4} fill="#1f2937" />
      <circle cx={65} cy={56} r={1.4} fill="#1f2937" />
      <path d="M44 62 C 50 70, 56 70, 60 66" stroke="#fde68a" strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
}

/** Лиса: рыжая мордочка с острыми ушами и белыми щёчками. */
function Fox() {
  return (
    <g>
      <polygon points="16,12 42,34 22,50" fill="#f97316" />
      <polygon points="84,12 58,34 78,50" fill="#f97316" />
      <polygon points="21,22 34,34 25,42" fill="#7c2d12" />
      <polygon points="79,22 66,34 75,42" fill="#7c2d12" />
      <path d="M14 40 Q 50 20 86 40 Q 80 68 50 90 Q 20 68 14 40 Z" fill="#fb923c" />
      <path d="M14 40 Q 30 64 50 90 Q 36 72 34 60 Q 24 58 14 40 Z" fill="#fff" />
      <path d="M86 40 Q 70 64 50 90 Q 64 72 66 60 Q 76 58 86 40 Z" fill="#fff" />
      <circle cx={38} cy={50} r={4} fill="#1f2937" />
      <circle cx={62} cy={50} r={4} fill="#1f2937" />
      <ellipse cx={50} cy={84} rx={5} ry={4} fill="#1f2937" />
    </g>
  );
}

export const PICTURES: Record<PictureId, ComponentType> = {
  watermelon: Watermelon,
```

Заменить:

```tsx
  cake: Cake,
  needle: Needle,
};
```

на:

```tsx
  cake: Cake,
  needle: Needle,
  mama: Mama,
  fox: Fox,
};
```

- [ ] **Step 5: Запустить тест**

Run: `npm test -- src/content/words.test.ts`
Expected: PASS, 2 passed

- [ ] **Step 6: Создать `src/theme/pony/Plate.tsx`**

```tsx
/** Цвет плашки-склада — по гласной, как у кубиков Зайцева (§4.5). */
const PLATE_FILL: Record<string, string> = {
  А: '#fecaca',
  У: '#bbf7d0',
  О: '#bfdbfe',
  Ы: '#fde68a',
  Э: '#e9d5ff',
  И: '#fbcfe8',
};

export const plateFill = (syllable: string): string => PLATE_FILL[syllable.slice(-1)] ?? '#e5e7eb';

/** Плашка-склад на поле: цветной брусочек со слогом. */
export function Plate({ syllable, size }: { syllable: string; size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <rect x={10} y={22} width={80} height={56} rx={12} fill={plateFill(syllable)} stroke="#7c3aed" strokeWidth={3} />
      <rect x={18} y={27} width={64} height={8} rx={4} fill="#fff" opacity={0.6} />
      <text x={50} y={66} textAnchor="middle" fontSize={34} fontWeight={800} fill="#7c3aed">
        {syllable}
      </text>
    </g>
  );
}
```

- [ ] **Step 7: Заменить `src/ui/ItemIcon.tsx` целиком (картинка по id, плашка)**

```tsx
import type { Item } from '../core/types';
import { letterInfo, type PictureId } from '../content/alphabet';
import { PICTURES } from '../theme/pony/pictures';
import { FLOWER_FILL } from '../theme/pony/Things';
import { plateFill } from '../theme/pony/Plate';

export function PictureSvg({ id }: { id: PictureId }) {
  const Pic = PICTURES[id];
  return (
    <svg className="slot__pic" viewBox="0 0 100 100" aria-hidden="true">
      <Pic />
    </svg>
  );
}

export function PictureIcon({ letter }: { letter: string }) {
  return <PictureSvg id={letterInfo(letter).picture} />;
}

/** Плашка-склад в клеточке значка и в полёте. */
export function PlateIcon({ syllable }: { syllable: string }) {
  return (
    <span className="plate" style={{ background: plateFill(syllable) }}>
      {syllable}
    </span>
  );
}

export function Dot({ fill }: { fill: string }) {
  return <span className="slot__dot" style={{ background: fill }} />;
}

/** Предмет в клеточке значка и в полёте к ней. */
export function ItemIcon({ item }: { item: Item }) {
  switch (item.kind) {
    case 'apple':
      return <>🍎</>;
    case 'flower':
      return <Dot fill={FLOWER_FILL[item.color]} />;
    case 'letter':
      return <span className="task__letter">{item.letter}</span>;
    case 'picture':
      return <PictureIcon letter={item.letter} />;
    case 'key':
      return <>🔑</>;
    case 'syllable':
      return <PlateIcon syllable={item.syllable} />;
  }
}
```

- [ ] **Step 8: Плашка на поле — в `src/ui/Board.tsx`**

Заменить:

```tsx
import { Glade } from '../theme/pony/Glade';
import { Flower, Gate, Key } from '../theme/pony/Things';
import { ImpactStar, Puff } from '../theme/pony/Effects';
import type { Flash } from './fx/useFlash';
```

на:

```tsx
import { Glade } from '../theme/pony/Glade';
import { Flower, Gate, Key } from '../theme/pony/Things';
import { Plate } from '../theme/pony/Plate';
import { ImpactStar, Puff } from '../theme/pony/Effects';
import type { Flash } from './fx/useFlash';
```

Заменить:

```tsx
    case 'picture':
      return <Glade item={item} size={CELL} />;
  }
}
```

на:

```tsx
    case 'picture':
      return <Glade item={item} size={CELL} />;
    case 'syllable':
      return <Plate syllable={item.syllable} size={CELL} />;
  }
}
```

- [ ] **Step 9: Значок слога и слова — в `src/ui/TaskBadge.tsx`**

Заменить:

```tsx
import type { ReactNode } from 'react';
import type { Item, Task } from '../core/types';
import { colorsOf, hasKey } from '../core/tasks';
import { FLOWER_FILL } from '../theme/pony/Things';
import { overflow } from './badge';
import { Dot, ItemIcon, PictureIcon } from './ItemIcon';
import { targetKey, type Target } from './fx/cues';
```

на:

```tsx
import type { ReactNode } from 'react';
import type { Item, Task } from '../core/types';
import { colorsOf, hasKey, syllablesOf } from '../core/tasks';
import { FLOWER_FILL } from '../theme/pony/Things';
import { plateFill } from '../theme/pony/Plate';
import { wordPicture } from '../content/words';
import { overflow } from './badge';
import { Dot, ItemIcon, PictureIcon, PictureSvg, PlateIcon } from './ItemIcon';
import { targetKey, type Target } from './fx/cues';
```

Заменить:

```tsx
      );
    }
  }
}
```

на:

```tsx
      );
    }
    case 'syllable': {
      const picked = letters(got, 'letter');
      // Слог сложился — вместо двух клеточек одна плашка (§4.5).
      if (picked.join('') === task.syllable) {
        return (
          <span className="task__plate task__plate--merged">
            <PlateIcon syllable={task.syllable} />
          </span>
        );
      }
      return (
        <span className="task__plate" style={{ background: plateFill(task.syllable) }}>
          {[...task.syllable].map((ch, i) => (
            <Slot key={i} target={slot(i)} hot={hot} filled={i < picked.length} wrong={i < picked.length && picked[i] !== ch}>
              <span className="task__letter">{picked[i] ?? ch}</span>
            </Slot>
          ))}
        </span>
      );
    }
    case 'readWord': {
      const picked = syllablesOf(got);
      return (
        <span className="task__reading">
          <PictureSvg id={wordPicture(task.syllables.join(''))} />
          <span className="task__word">
            {task.syllables.map((s, i) => (
              <Slot key={i} target={slot(i)} hot={hot} filled={i < picked.length} wrong={i < picked.length && picked[i] !== s}>
                <PlateIcon syllable={picked[i] ?? s} />
              </Slot>
            ))}
          </span>
        </span>
      );
    }
  }
}
```

- [ ] **Step 10: Стили в `src/styles.css`**

Заменить:

```css
.slot__q { font-size: 44px; font-weight: 800; color: var(--violet); }

button.strip__chip { border: none; padding: 0; font-family: inherit; cursor: pointer; box-shadow: 0 3px 0 var(--pink); }
.strip__chip--selected { background: #c4b5fd; transform: scale(1.12); }
```

на:

```css
.slot__q { font-size: 44px; font-weight: 800; color: var(--violet); }

/* Слоги (§4.5): плашка-склад, слог на значке, слово из плашек под картинкой. */
.plate {
  display: inline-block;
  padding: 2px 10px;
  border: 3px solid var(--violet);
  border-radius: 12px;
  font-size: 40px;
  font-weight: 800;
  line-height: 1.15;
  color: var(--violet);
}
.slot .plate { font-size: 30px; }
.task__plate { display: flex; gap: 4px; padding: 4px; border-radius: 18px; border: 3px dashed var(--violet); }
.task__plate--merged { border-color: transparent; }
.task__reading { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.task__reading > .slot__pic { width: 52px; height: 52px; }
.task__word { display: flex; gap: 6px; }
.task__word .slot { height: 56px; }

button.strip__chip { border: none; padding: 0; font-family: inherit; cursor: pointer; box-shadow: 0 3px 0 var(--pink); }
.strip__chip--selected { background: #c4b5fd; transform: scale(1.12); }
```

- [ ] **Step 11: Типы, тесты, сборка**

Run: `npx tsc --noEmit && npm test`
Expected: PASS, 549 passed

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 12: Commit**

```bash
git add -A
git commit -m "feat(ui): плашки-склады, картинки мамы и лисы, значок слога и слова"
```

---

### Task 12: Слияние — буквы съезжаются в плашку, плашки в слово

**Files:**
- Modify: `src/ui/fx/FlyLayer.tsx`, `src/ui/LevelScreen.tsx`, `src/ui/TaskBadge.tsx`, `src/styles.css`

Спека §4.5. «Принеси слог»: когда подобрана гласная, завершающая слог (`mergesInto`), на её клетке согласная и гласная съезжаются, загорается плашка с искрами и летит на значок (`MERGE_MS`). «Прочитай слово»: на победе плашки на значке съезжаются без промежутков в слово под картинкой.

- [ ] **Step 1: Заменить `src/ui/fx/FlyLayer.tsx` целиком**

```tsx
import type { CSSProperties } from 'react';
import type { Item } from '../../core/types';
import { plateFill } from '../../theme/pony/Plate';
import { ItemIcon } from '../ItemIcon';
import type { Point } from './geometry';

/** Подобранный предмет летит с поля в клеточку значка (§4) — вместо голоса и «поп». */
export interface Flight {
  id: number;
  item: Item;
  from: Point;
  to: Point;
  /** Слог, в который съезжаются буквы перед полётом (§4.5); null — обычный полёт. */
  merge: string | null;
}

/** Буквы слога съезжаются в плашку, плашка вспыхивает искрами и летит на значок. */
function Merge({ syllable }: { syllable: string }) {
  return (
    <span className="flyer__merge" style={{ '--plate': plateFill(syllable) } as CSSProperties}>
      <span className="flyer__half flyer__half--left">{syllable.slice(0, 1)}</span>
      <span className="flyer__half flyer__half--right">{syllable.slice(1)}</span>
    </span>
  );
}

export function FlyLayer({ flights }: { flights: readonly Flight[] }) {
  return (
    <>
      {flights.map((f) => (
        <div
          key={f.id}
          className={f.merge ? 'flyer flyer--merge' : 'flyer'}
          aria-hidden="true"
          style={{ left: f.from.x, top: f.from.y, '--dx': `${f.to.x - f.from.x}px`, '--dy': `${f.to.y - f.from.y}px` } as CSSProperties}
        >
          {f.merge ? (
            <Merge syllable={f.merge} />
          ) : (
            <span className="flyer__item">
              <ItemIcon item={f.item} />
            </span>
          )}
          {[1, 2, 3].map((n) => (
            <span key={n} className={`flyer__spark flyer__spark--${n}`}>
              ✦
            </span>
          ))}
        </div>
      ))}
    </>
  );
}
```

- [ ] **Step 2: Слияние в `src/ui/LevelScreen.tsx`**

Заменить:

```tsx
import { Controls, buttonOf } from './Controls';
import { impactOf, type Impact } from './fx/impact';
import { badgeTarget, blame, targetKey, type Target } from './fx/cues';
import { boxCenter, cellCenter, type Point } from './fx/geometry';
import { FlyLayer, type Flight } from './fx/FlyLayer';
```

на:

```tsx
import { Controls, buttonOf } from './Controls';
import { impactOf, type Impact } from './fx/impact';
import { badgeTarget, blame, mergesInto, targetKey, type Target } from './fx/cues';
import { boxCenter, cellCenter, type Point } from './fx/geometry';
import { FlyLayer, type Flight } from './fx/FlyLayer';
```

Заменить:

```tsx
/** Полёт подобранного предмета в клеточку значка; пони ждёт на клетке, пока он летит. */
const FLY_MS = 450;
/** Сколько пони грустит после неудачи, прежде чем дорожку снова можно править. */
const SAD_MS = 1500;
```

на:

```tsx
/** Полёт подобранного предмета в клеточку значка; пони ждёт на клетке, пока он летит. */
const FLY_MS = 450;
/** Буквы слога съезжаются в плашку, и она летит на значок (§4.5). */
const MERGE_MS = 900;
/** Сколько пони грустит после неудачи, прежде чем дорожку снова можно править. */
const SAD_MS = 1500;
```

Заменить:

```tsx
    if (!board || !badge) return null;
    const from = cellCenter(board, level.cols, level.rows, item.at);
    const target = badgeTarget(level.task, before, item);
    const slot = target && badgeRef.current?.querySelector(`[data-target="${targetKey(target)}"]`);
    // Предмет, ненужный заданию, искрится на месте; лишний летит в конец значка, где появится красная клеточка.
    const to: Point = slot
```

на:

```tsx
    if (!board || !badge) return null;
    const from = cellCenter(board, level.cols, level.rows, item.at);
    const merge = mergesInto(level.task, before, item);
    const target = badgeTarget(level.task, before, item);
    const slot = merge
      ? badgeRef.current?.querySelector('.task__plate')
      : target && badgeRef.current?.querySelector(`[data-target="${targetKey(target)}"]`);
    // Предмет, ненужный заданию, искрится на месте; лишний летит в конец значка, где появится красная клеточка.
    const to: Point = slot
```

Заменить:

```tsx
        ? { x: badge.left + badge.width, y: badge.top + badge.height / 2 }
        : from;
    return { id: ++flightId.current, item, from, to };
  }
```

на:

```tsx
        ? { x: badge.left + badge.width, y: badge.top + badge.height / 2 }
        : from;
    return { id: ++flightId.current, item, from, to, merge };
  }
```

Заменить:

```tsx
        setPicked((p) => new Set(p).add(key(e.item.at)));
        if (flight) setFlights((f) => [...f, flight]);
        await wait(FLY_MS);
        if (!alive.current) return;
        if (flight) setFlights((f) => f.filter((x) => x.id !== flight.id));
```

на:

```tsx
        setPicked((p) => new Set(p).add(key(e.item.at)));
        if (flight) setFlights((f) => [...f, flight]);
        await wait(flight?.merge ? MERGE_MS : FLY_MS);
        if (!alive.current) return;
        if (flight) setFlights((f) => f.filter((x) => x.id !== flight.id));
```

Заменить:

```tsx
        </button>
        <div ref={badgeRef}>
          <TaskBadge task={level.task} locked={!!level.locked} got={got} blame={blamed?.value ?? null} />
        </div>
      </header>
```

на:

```tsx
        </button>
        <div ref={badgeRef}>
          <TaskBadge
            task={level.task}
            locked={!!level.locked}
            got={got}
            blame={blamed?.value ?? null}
            merged={phase === 'won' || phase === 'done'}
          />
        </div>
      </header>
```

- [ ] **Step 3: Слово съезжается на победе — в `src/ui/TaskBadge.tsx`**

Заменить:

```tsx
const slot = (i: number) => targetKey({ kind: 'slot', index: i });

function TaskIcon({ task, got, hot }: { task: Task; got: readonly Item[]; hot: string | null }) {
  switch (task.type) {
    case 'reach':
```

на:

```tsx
const slot = (i: number) => targetKey({ kind: 'slot', index: i });

interface IconProps {
  task: Task;
  got: readonly Item[];
  hot: string | null;
  merged: boolean;
}

function TaskIcon({ task, got, hot, merged }: IconProps) {
  switch (task.type) {
    case 'reach':
```

Заменить:

```tsx
        <span className="task__reading">
          <PictureSvg id={wordPicture(task.syllables.join(''))} />
          <span className="task__word">
            {task.syllables.map((s, i) => (
              <Slot key={i} target={slot(i)} hot={hot} filled={i < picked.length} wrong={i < picked.length && picked[i] !== s}>
```

на:

```tsx
        <span className="task__reading">
          <PictureSvg id={wordPicture(task.syllables.join(''))} />
          {/* Победа: плашки съезжаются в слово под картинкой (§4.5). */}
          <span className={merged ? 'task__word task__word--merged' : 'task__word'}>
            {task.syllables.map((s, i) => (
              <Slot key={i} target={slot(i)} hot={hot} filled={i < picked.length} wrong={i < picked.length && picked[i] !== s}>
```

Заменить:

```tsx
  /** Что не так у замка: эта клеточка или замочек мигает. */
  blame?: Target | null;
}

/** Задание над полем — только картинками: вслух его читает родитель (§2). */
export function TaskBadge({ task, locked, got, blame = null }: Props) {
  const hot = blame ? targetKey(blame) : null;
  return (
```

на:

```tsx
  /** Что не так у замка: эта клеточка или замочек мигает. */
  blame?: Target | null;
  /** Задание выполнено: плашки слова съезжаются вместе. */
  merged?: boolean;
}

/** Задание над полем — только картинками: вслух его читает родитель (§2). */
export function TaskBadge({ task, locked, got, blame = null, merged = false }: Props) {
  const hot = blame ? targetKey(blame) : null;
  return (
```

Заменить:

```tsx
        </span>
      )}
      <TaskIcon task={task} got={got} hot={hot} />
      {overflow(task, got).map(({ item, wrong }, i) => {
        const target = targetKey({ kind: 'extra', index: i });
```

на:

```tsx
        </span>
      )}
      <TaskIcon task={task} got={got} hot={hot} merged={merged} />
      {overflow(task, got).map(({ item, wrong }, i) => {
        const target = targetKey({ kind: 'extra', index: i });
```

- [ ] **Step 4: Стили в `src/styles.css`**

Заменить:

```css
.task__reading > .slot__pic { width: 52px; height: 52px; }
.task__word { display: flex; gap: 6px; }
.task__word .slot { height: 56px; }

button.strip__chip { border: none; padding: 0; font-family: inherit; cursor: pointer; box-shadow: 0 3px 0 var(--pink); }
```

на:

```css
.task__reading > .slot__pic { width: 52px; height: 52px; }
.task__word { display: flex; gap: 6px; }
.task__word .slot { height: 56px; transition: min-width 0.4s, padding 0.4s, border-color 0.4s, background 0.4s; }
.task__word { transition: gap 0.4s; }
.task__word--merged { gap: 0; animation: spring 0.5s 0.3s; }
.task__word--merged .slot { min-width: 0; padding: 0; border-color: transparent; background: transparent; }
.task__word--merged .plate { border-radius: 0; }
.task__word--merged .slot:first-child .plate { border-radius: 12px 0 0 12px; }
.task__word--merged .slot:last-child .plate { border-radius: 0 12px 12px 0; }
.task__word--merged .slot + .slot .plate { border-left-width: 0; }

.flyer--merge { animation: merge-fly 0.9s ease-in both; }
.flyer__merge {
  display: inline-flex;
  padding: 2px 10px;
  border: 3px solid transparent;
  border-radius: 12px;
  font-size: 44px;
  font-weight: 800;
  color: var(--violet);
  animation: plate-in 0.9s both;
}
.flyer__half { display: inline-block; }
.flyer__half--left { animation: slide-from-left 0.9s both; }
.flyer__half--right { animation: slide-from-right 0.9s both; }
@keyframes merge-fly {
  0%, 45% { transform: translate(-50%, -50%) scale(1.3); }
  100% { transform: translate(calc(var(--dx) - 50%), calc(var(--dy) - 50%)) scale(0.9); }
}
@keyframes plate-in {
  0%, 35% { background: transparent; border-color: transparent; }
  45%, 100% { background: var(--plate); border-color: var(--violet); }
}
@keyframes slide-from-left {
  0% { transform: translateX(-36px); }
  40%, 100% { transform: none; }
}
@keyframes slide-from-right {
  0% { transform: translateX(36px); }
  40%, 100% { transform: none; }
}

button.strip__chip { border: none; padding: 0; font-family: inherit; cursor: pointer; box-shadow: 0 3px 0 var(--pink); }
```

Заменить:

```css
  .flyer { animation-name: fade-out; }
  .flyer__spark { animation: none; }
  .fx-bounce { animation-name: blink-soft; }
  .fx-bounce .glade__letter, .fx-bounce .glade__pic { animation: none; }
```

на:

```css
  .flyer { animation-name: fade-out; }
  .flyer__spark { animation: none; }
  .flyer--merge { animation-name: fade-out; }
  .flyer__half { animation: none; }
  .task__word, .task__word .slot { transition: none; }
  .task__word--merged { animation: none; }
  .fx-bounce { animation-name: blink-soft; }
  .fx-bounce .glade__letter, .fx-bounce .glade__pic { animation: none; }
```

- [ ] **Step 5: Типы, тесты, сборка**

Run: `npx tsc --noEmit && npm test`
Expected: PASS, 549 passed

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(ui): слияние — буквы съезжаются в плашку, плашки в слово"
```

---

### Task 13: Район 6 «Слоговая поляна» и шестая страница карты

**Files:**
- Create: `src/content/levels/district6.ts`
- Modify: `src/content/levels/index.ts`, `src/content/levels/levels.test.ts`, `src/ui/MapScreen.tsx`

Семь уровней: МА; МУ (У лежит на пути раньше М); МА или МО (лишняя гласная на прямой); СА или ША (лишняя согласная у старта); МА-МА из плашек; ЛУ-НА (НА ближе, но читать с ЛУ); ЛИ-СА с лишней плашкой ЛУ. Кратчайшие решения решателя: 4, 6, 7, 8, 6, 8, 8 шагов. Тест контента получает правила слогов и картинок слов; все правила плана 3 действуют и для района 6.

- [ ] **Step 1: Правила контента — в `src/content/levels/levels.test.ts`**

Заменить:

```ts
import { isSolved, singleFixes, validLength, wrongArrow } from '../../core/fix';
import { compress, presses } from '../../core/program';
import { letterInfo } from '../alphabet';
import { PICTURES } from '../../theme/pony/pictures';
import type { Dir, Level } from '../../core/types';

function lettersUsed(level: Level): string[] {
  const fromItems = level.items.flatMap((i) => (i.kind === 'letter' || i.kind === 'picture' ? [i.letter] : []));
  const t = level.task;
  const fromTask =
    t.type === 'deliverLetter' || t.type === 'firstSound' ? [t.letter] : t.type === 'buildWord' ? [...t.word] : [];
  return [...fromItems, ...fromTask];
}
```

на:

```ts
import { isSolved, singleFixes, validLength, wrongArrow } from '../../core/fix';
import { compress, presses } from '../../core/program';
import { letterSequence } from '../../core/tasks';
import { letterInfo } from '../alphabet';
import { CONTINUANTS, VOWELS, isSyllable } from '../syllables';
import { wordPicture } from '../words';
import { PICTURES } from '../../theme/pony/pictures';
import type { Dir, Level } from '../../core/types';

/** Все слоги уровня: из задания и с плашек на поле. */
function syllablesUsed(level: Level): string[] {
  const t = level.task;
  const fromTask = t.type === 'syllable' ? [t.syllable] : t.type === 'readWord' ? t.syllables : [];
  return [...fromTask, ...level.items.flatMap((i) => (i.kind === 'syllable' ? [i.syllable] : []))];
}

function lettersUsed(level: Level): string[] {
  const fromItems = level.items.flatMap((i) => (i.kind === 'letter' || i.kind === 'picture' ? [i.letter] : []));
  const t = level.task;
  const fromTask = t.type === 'deliverLetter' || t.type === 'firstSound' ? [t.letter] : [...(letterSequence(t) ?? '')];
  return [...fromItems, ...fromTask, ...syllablesUsed(level).flatMap((s) => [...s])];
}
```

Заменить:

```ts
  });

  it('are 7 per district, districts 1..5 in order', () => {
    expect(LEVELS).toHaveLength(35);
    for (let d = 1; d <= 5; d++) {
      expect(LEVELS.slice((d - 1) * 7, d * 7).every((l) => l.district === d)).toBe(true);
    }
```

на:

```ts
  });

  it('are 7 per district, districts 1..6 in order', () => {
    expect(LEVELS).toHaveLength(42);
    for (let d = 1; d <= 6; d++) {
      expect(LEVELS.slice((d - 1) * 7, d * 7).every((l) => l.district === d)).toBe(true);
    }
```

Заменить:

```ts
        expect(NO_FIRST_SOUND).not.toContain(t.letter);
        for (const i of level.items) if (i.kind === 'picture') expect(NO_FIRST_SOUND).not.toContain(i.letter);
      });
```

на:

```ts
        expect(NO_FIRST_SOUND).not.toContain(t.letter);
        for (const i of level.items) if (i.kind === 'picture') expect(NO_FIRST_SOUND).not.toContain(i.letter);
      });

      it('merges only drawn-out consonants with learned vowels (§4.5)', () => {
        for (const s of syllablesUsed(level)) expect(isSyllable(s), s).toBe(true);
        if (level.district !== 6) return;
        // На слоговой поляне и буквы на поле — только протяжные согласные и гласные (никаких К, Т).
        for (const i of level.items) if (i.kind === 'letter') expect([...CONTINUANTS, ...VOWELS]).toContain(i.letter);
      });

      it('shows a picture for a word read from plates', () => {
        const t = level.task;
        if (t.type === 'readWord') expect(() => wordPicture(t.syllables.join(''))).not.toThrow();
      });
```

- [ ] **Step 2: Создать `src/content/levels/district6.ts`**

```ts
import type { Level } from '../../core/types';

/** Слоговая поляна: слияние согласной с гласной в слог и слова из плашек-складов (§4.5). */
export const DISTRICT_6: Level[] = [
  {
    id: 'd6-1', district: 6, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'М' },
      { kind: 'letter', at: { x: 3, y: 1 }, letter: 'А' },
    ],
    task: { type: 'syllable', syllable: 'МА' },
  },
  {
    id: 'd6-2', district: 6, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    // У лежит прямо на пути — сначала надо зайти за М.
    obstacles: [{ x: 3, y: 2 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'У' },
      { kind: 'letter', at: { x: 1, y: 0 }, letter: 'М' },
    ],
    task: { type: 'syllable', syllable: 'МУ' },
  },
  {
    id: 'd6-3', district: 6, cols: 6, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 5, y: 1 },
    // На прямой — О, а нужна А: МА, а не МО.
    obstacles: [{ x: 4, y: 2 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'М' },
      { kind: 'letter', at: { x: 2, y: 1 }, letter: 'О' },
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'А' },
    ],
    task: { type: 'syllable', syllable: 'МА' },
  },
  {
    id: 'd6-4', district: 6, cols: 6, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 5, y: 3 },
    // Ш рядом со стартом, С — дальше: СА, а не ША.
    obstacles: [{ x: 2, y: 1 }, { x: 4, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 0 }, letter: 'Ш' },
      { kind: 'letter', at: { x: 0, y: 2 }, letter: 'С' },
      { kind: 'letter', at: { x: 3, y: 2 }, letter: 'А' },
    ],
    task: { type: 'syllable', syllable: 'СА' },
  },
  {
    id: 'd6-5', district: 6, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [
      { kind: 'syllable', at: { x: 1, y: 1 }, syllable: 'МА' },
      { kind: 'syllable', at: { x: 3, y: 0 }, syllable: 'МА' },
    ],
    task: { type: 'readWord', syllables: ['МА', 'МА'] },
  },
  {
    id: 'd6-6', district: 6, cols: 6, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 5, y: 0 },
    // НА ближе к пони, но читать надо с ЛУ.
    obstacles: [{ x: 2, y: 2 }, { x: 4, y: 1 }],
    items: [
      { kind: 'syllable', at: { x: 1, y: 1 }, syllable: 'ЛУ' },
      { kind: 'syllable', at: { x: 3, y: 1 }, syllable: 'НА' },
    ],
    task: { type: 'readWord', syllables: ['ЛУ', 'НА'] },
  },
  {
    id: 'd6-7', district: 6, cols: 6, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 5, y: 3 },
    // Лишняя плашка ЛУ: ЛИ-СА, а не ЛУ-СА.
    obstacles: [{ x: 3, y: 1 }, { x: 1, y: 3 }],
    items: [
      { kind: 'syllable', at: { x: 1, y: 1 }, syllable: 'ЛУ' },
      { kind: 'syllable', at: { x: 2, y: 0 }, syllable: 'ЛИ' },
      { kind: 'syllable', at: { x: 4, y: 2 }, syllable: 'СА' },
    ],
    task: { type: 'readWord', syllables: ['ЛИ', 'СА'] },
  },
];
```

- [ ] **Step 3: Убедиться, что тест контента падает (район ещё не подключён)**

Run: `npm test -- src/content/levels`
Expected: FAIL, 1 failed | 434 passed — `are 7 per district, districts 1..6 in order`: `AssertionError: expected [ …(35) ] to have a length of 42 but got 35`

- [ ] **Step 4: Подключить район — заменить `src/content/levels/index.ts` целиком**

```ts
import type { Level } from '../../core/types';
import { DISTRICT_1 } from './district1';
import { DISTRICT_2 } from './district2';
import { DISTRICT_3 } from './district3';
import { DISTRICT_4 } from './district4';
import { DISTRICT_5 } from './district5';
import { DISTRICT_6 } from './district6';

export const LEVELS: Level[] = [
  ...DISTRICT_1,
  ...DISTRICT_2,
  ...DISTRICT_3,
  ...DISTRICT_4,
  ...DISTRICT_5,
  ...DISTRICT_6,
];
```

- [ ] **Step 5: Запустить тест контента**

Run: `npm test -- src/content/levels`
Expected: PASS, 519 passed

- [ ] **Step 6: Шестая страница карты — в `src/ui/MapScreen.tsx`**

Заменить:

```tsx
  { icon: '💎', sky: '#ede9fe' },
  { icon: '⭐', sky: '#fce7f3' },
];
```

на:

```tsx
  { icon: '💎', sky: '#ede9fe' },
  { icon: '⭐', sky: '#fce7f3' },
  { icon: '🧩', sky: '#ffedd5' },
];
```

Заменить:

```tsx
}

/** Номера районов по порядку уровней: [1, 2, 3, 4, 5]. */
function districtsOf(levels: readonly Level[]): number[] {
  return [...new Set(levels.map((l) => l.district))];
```

на:

```tsx
}

/** Номера районов по порядку уровней: [1, 2, 3, 4, 5, 6]. */
function districtsOf(levels: readonly Level[]): number[] {
  return [...new Set(levels.map((l) => l.district))];
```

- [ ] **Step 7: Типы, тесты, сборка**

Run: `npx tsc --noEmit && npm test`
Expected: PASS, 703 passed (23 файла)

Run: `npm run build`
Expected: сборка без ошибок (`✓ built in …`)

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(content): район 6 «Слоговая поляна» — слоги и слова из плашек"
```

---

### Task 14: Бэклог и ручная проверка в браузере

**Files:**
- Modify: `docs/backlog.md`

- [ ] **Step 1: Заменить `docs/backlog.md` целиком**

Голосовые пункты уходят (звука нет), салют и «рюкзачок» сделаны, новые мелочи плана 4 — в конец.

```markdown
# Бэклог

Замечания ревью, отложенные до следующих планов.

## План 2 (пони-питомец)
- Сохранение: добавить `pet` и `settings` без сброса прогресса (опциональные поля при version 1 или миграция v1→v2). Сейчас неизвестная версия = чистый старт.
- Питомец тоже без звука (спека §2, §7): «проголодалась» — анимацией и пустой корзинкой.

## План 5 (родительское меню)
- Таймер сессии, «открыть все уровни», «сбросить прогресс» (спека §8). Настроек голоса и звука нет.

## Сделано в плане 4
- Игра без звука: речь, звуки Web Audio, фразы и числа словами удалены; задания читает родитель.
- Анимации эмоций вместо звука: звёздочка удара, «пуф», грустная пони, мигающая клеточка, тряска ворот, полёт предмета в значок, салют, подпрыгивание полянки, мигание ▶. Салют и «рюкзачок» из плана 3 закрыты (рюкзачок — полётом в значок).
- Район 6 «Слоговая поляна»: слоги и слова из плашек.

## Осталось от плана 3
- Подсказка 💡 на лесенке не предлагает конкретный узор для 🔁 — только мигает кнопкой.

## Мелочи интерфейса
- «Почини дорожку»: после прогона мигает стрелка, где пони застряла, а не та, которую надо менять (на d3-6 это разные стрелки); точную подсказывает 💡.
- Защита от двойного клика (350 мс) глотает быстрый второй ⟲, если первый закрыл пустую рамку.
- Нажатие на закрытый уровень на карте: покачивание и звёздочка удара.
- Кнопка «Карта» активна во время прогона (сейчас это выход для родителя).
- Экраны уже 950 px: ряд кнопок не помещается.
- Значок «прочитай слово» выше остальных на ~30 px — поле чуть меньше (на 1280×800 помещается).
- Полёт предмета берёт координаты в момент подбора: если окно меняют во время прогона, предмет может прилететь мимо клеточки.

## Из финального ревью плана 3
- Если первый проход узора в рамке 🔁 уже дошёл до замка, ×2/×3/×4 дают только удар — подсветить ⟲ или скрыть ×N.
- ▶ работает при открытой рамке (узор один раз); после неудачи рамка остаётся открытой.
- Подсказка «убери k шагов» считает раскрытые шаги, а ⟲ убирает рамку 🔁 целиком.
- Карта после выхода из уровня открывается на районе первого непройденного уровня, а не того, откуда вернулись.
- `aria-label` кружка на карте — глобальный номер, на кружке — номер на странице.

## Идеи из исследования конкурентов (2026-11-30), не взяты в планы 3–4
- «Где остановится пони?» — показана программа, ребёнок выбирает одну из трёх клеток (Code Karts/Cubetto).
- Цветные клетки-условия: на оранжевой клетке пони сам поворачивает (codeSpark, Code.org).
- «Где больше?» — две дорожки с разным числом яблок; «иди только по кругам» (фигуры).
- Функция-«рюкзак» как у Cubetto (развитие 🔁).
- Адаптивность: после двух ошибок задание проще; отчёт родителю об освоенных буквах; наклейки за навык.
- Прописи мышью: пони идёт по контуру буквы, ребёнок кликает точки по порядку.
```

- [ ] **Step 2: Запустить dev-сервер и пройти чек-лист**

Запуск: preview-сервер `pony-abc` из `.claude/launch.json` (порт 5180), открыть `http://localhost:5180`, окно **1280×800**. Чтобы не проходить уровни подряд, открыть всё до района 6 из консоли браузера и перезагрузить страницу:

```js
localStorage.setItem('pony-abc/save', JSON.stringify({ version: 1, levels: Object.fromEntries(
  ['d1','d2','d3','d4','d5','d6'].flatMap((d) => [1,2,3,4,5,6,7].map((n) => [`${d}-${n}`, 1])).slice(0, 41)) }));
```

(открыты все 42 уровня, последний — текущий). Каждый пункт — скриншотом или чтением DOM; короткие анимации удобно ловить скриптом в консоли, который каждые 30 мс смотрит, появился ли нужный класс (`.fx-impact`, `.fx-puff`, `.task .blink`, `.flyer`, `.flyer--merge`, `.confetti`, `.pony--sad`, `.pony__tear`).

1. **Тишина.** Ни на одном экране нет звука и 🔊; значок задания не кнопка (нажатие ничего не делает). В исходниках `grep -rnE "speechSynthesis|AudioContext" src` пусто.
2. **Удар (d1-2).** Стрелка в дерево или за край — стрелка трясётся, у края конца дорожки вспыхивает жёлтая звёздочка в сторону удара. На d5-1: 🔁 ⬆ ⬆ ×3 — трясётся ×3, звёздочка там, где повтор упирается; четвёртая стрелка в узор — трясётся стрелка.
3. **Тупик (любой уровень, ▶ на короткой дорожке).** Пони грустит: ушко опущено, слезинка капает, пони наклонена; над концом дорожки облачко «пуф» поднимается и тает. Через ~1,5 с можно строить дальше.
4. **«Почини дорожку» (d3-6).** ▶ на заготовке — пони упирается, вздрагивает, у края клетки звёздочка в сторону сломанной стрелки; после прогона сломанная стрелка мигает в ленте. Замена с обрезкой хвоста (вторую стрелку на ⬇ в d3-3) — звёздочка там, где обрезано.
5. **Не то задание.** d1-4: привезти О вместо А — клеточка значка красная и мигает. d4-7 (ЛУНА): собрать ЛУ и прийти — мигает пустая третья клеточка. d2-4: четыре яблока при задании «три» — мигает красная лишняя клеточка. Пони грустит.
6. **Ворота (d2-5).** Прямо к замку без ключа — решётка (поверх пони) трясётся, замочек на значке мигает. Через ключ — ключ летит к замочку, 🔒 → 🔓, решётка исчезает.
7. **Подбор (d2-4, d2-6, d4-4).** Каждый подобранный предмет исчезает с поля и в белом кружке со звёздочками летит в свою клеточку значка; пони ждёт на клетке; клеточка заполняется и пружинит. Лишний предмет летит в конец значка, там появляется красная клеточка.
8. **Победа (любой уровень).** Конфетти из центра и три салюта сверху, пони прыгает с приседанием; через ~1,2 с карточка, звёзды прилетают сверху по одной. Конфетти не мешает нажимать кнопки карточки.
9. **Полянка (d1-4, d3-1, d5-2).** Нажатие на полянку — она подпрыгивает, следом подскакивают буква и картинка; на яблоко, цветок, ключ, плашку — подпрыгивают целиком.
10. **Подсказка (d1-1).** Построить дорожку до замка, 💡 — мигает ▶.
11. **Карта.** Шестая страница: значок 🧩, персиковое небо, 7 кружков; после прохождения d5-7 открыт d6-1; ▶ на шестой странице неактивна. Без прокрутки.
12. **Слог МА (d6-1).** На значке плашка с бледными М и А. М летит в первую клеточку; на клетке А буквы съезжаются в розовую плашку «МА» с искрами, плашка летит на значок, вместо двух клеточек — одна плашка. Победа.
13. **Порядок букв (d6-2 МУ).** Прямо вправо — сначала У: у замка мигает красная первая клеточка. Правильно: ⬆ ➡ ⬇ ➡ ➡ ➡.
14. **Лишняя гласная и согласная (d6-3, d6-4).** МО вместо МА — мигает вторая клеточка (красная О). ША вместо СА — мигает первая. Правильные пути: d6-3 ➡ ⬆ ➡ ➡ ➡ ➡ ⬇; d6-4 ⬇ ⬇ ➡ ➡ ➡ ➡ ➡ ⬇.
15. **Слово из плашек (d6-5 МАМА, d6-6 ЛУНА).** На значке картинка (сердечко с мамой и малышом / луна), под ней бледные плашки. Плашки на поле цветные, со слогом. Каждая подобранная плашка летит в свою клеточку. На d6-6 сначала НА — первая клеточка красная, у замка мигает. На победе плашки съезжаются в слово под картинкой.
16. **Лишняя плашка (d6-7 ЛИСА).** Через ЛУ — красная клеточка, мигает. Правильно ➡ ➡ ➡ ➡ ⬇ ⬇ ➡ ⬇: ЛИ, СА, слово ЛИСА под лисой.
17. **Меньше движения.** В DevTools → Rendering → «Emulate CSS prefers-reduced-motion: reduce»: полётов нет (предмет гаснет на месте, клеточка проявляется), пони на победе только чуть подпрыгивает, конфетти — неподвижная россыпь, которая гаснет, тряска еле заметна, мигание — прозрачностью. Игра проходится так же.
18. **Без регрессий.** Уровни районов 1–5 проходятся как раньше: 🔁 и ×N, «почини дорожку», ключ, узор; звёзды и открытые уровни сохраняются после перезагрузки.
19. На всех экранах при 1280×800 нет прокрутки (`document.documentElement.scrollHeight === innerHeight`), в консоли нет ошибок и предупреждений React.

- [ ] **Step 3: Исправить найденное и закоммитить**

```bash
git add -A
git commit -m "docs: бэклог после плана 4; правки по ручной проверке"
```
