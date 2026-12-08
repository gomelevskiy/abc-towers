# «Радужная тропинка». План 1: ядро и первый район

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Играбельная версия: карта из 7 уровней района «Облачная долина» (буквы А, У, О). Ребёнок строит дорожку стрелками, пони идёт к замку, задания «дойди до замка» и «привези букву», звёзды, подсказка, озвучка, прогресс в localStorage.

**Architecture:** Чистая логика в `src/core` (дорожка, прогон, задания, солвер, звёзды) без React, полностью под тестами. Контент (азбука, фразы, уровни) в `src/content`, проверяется тестом проходимости. Оформление темы «пони» — SVG-компоненты в `src/theme/pony`. Экраны в `src/ui` проигрывают события из `core/run` анимацией.

**Tech Stack:** React 19, Vite 6, TypeScript 5.7, Vitest 3. Без роутера и сторонних UI-библиотек. Речь — Web Speech API, звуки — Web Audio.

Спецификация: `docs/superpowers/specs/2026-11-18-pony-abc-design.md`.

**Дорожная карта планов** (каждый заканчивается работающей игрой):
1. **Этот план** — ядро, район 1, карта, уровень, озвучка, сохранение.
2. Пони-питомец — выбор яйца, 5 этапов роста, энергия, корзинка, домик.
3. Районы 2–5 — картинки азбуки, задания «первый звук», «слово», «яблочки» с живым заполнением, блок 🔁.
4. Голос и родитель — голосовой шаг, родительское меню, таймер сессии.

Все команды выполняются из корня проекта `~/Downloads/pony-abc`.

---

## Структура файлов этого плана

```
package.json, index.html, vite.config.ts, tsconfig.json
src/
  main.tsx                 точка входа
  styles.css               все стили
  core/
    types.ts               Dir, Cell, Item, Task, Level
    fixtures.ts            makeLevel() для тестов
    grid.ts                move, inBounds, isObstacle, itemAt, dirBetween, key
    path.ts                pathCells, canStep, isComplete, connections
    run.ts                 run → RunEvent[], collected
    tasks.ts               checkTask → Verdict
    solver.ts              solve (кратчайшее решение), hint
    stars.ts               starsFor
  content/
    alphabet.ts            15 букв: картинка, слово, район, голосовые варианты
    phrases.ts             тексты для озвучки
    levels/district1.ts    7 уровней
    levels/index.ts        LEVELS
  storage/
    save.ts                load/persist с версией
    progress.ts            recordResult, isUnlocked, currentIndex
  audio/
    speaker.ts             Speaker + синтез речи
    sfx.ts                 звуки
  theme/pony/
    Pony.tsx, Castle.tsx, Scenery.tsx (Tree, Rock, Apple), PathTile.tsx, Glade.tsx, pictures.tsx
  ui/
    services.ts            экземпляры speaker и sfx
    arrows.ts              символы стрелок
    App.tsx, MapScreen.tsx, LevelScreen.tsx, Board.tsx, ProgramStrip.tsx, Controls.tsx, TaskBadge.tsx, ResultOverlay.tsx
```

Тесты лежат рядом с кодом: `src/core/path.test.ts` и т. д.

---

### Task 1: Каркас проекта

**Files:**
- Create: `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `src/main.tsx`, `src/styles.css`, `src/ui/App.tsx`, `src/smoke.test.ts`

- [ ] **Step 1: Создать `package.json`**

```json
{
  "name": "pony-abc",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "typescript": "^5.7.2",
    "vite": "^6.0.5",
    "vitest": "^3.0.0"
  }
}
```

- [ ] **Step 2: Создать `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noEmit": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "types": ["vite/client"]
  },
  "include": ["src", "vite.config.ts"]
}
```

- [ ] **Step 3: Создать `vite.config.ts`**

```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: { environment: 'node' },
});
```

- [ ] **Step 4: Создать `index.html`**

```html
<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Радужная тропинка</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;800&subset=cyrillic&display=swap" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 5: Создать `src/main.tsx`, временный `src/ui/App.tsx` и пустой `src/styles.css`**

`src/main.tsx`:
```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

`src/ui/App.tsx` (заменяется в Task 14):
```tsx
export function App() {
  return <h1>Радужная тропинка</h1>;
}
```

`src/styles.css`: пустой файл.

- [ ] **Step 6: Добавить smoke-тест `src/smoke.test.ts`**

```ts
import { describe, it, expect } from 'vitest';

describe('toolchain', () => {
  it('runs tests', () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 7: Установить зависимости и проверить**

Run: `npm install && npm test && npm run build`
Expected: `1 passed`, сборка завершается без ошибок, появляется `dist/`.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: каркас Vite + React + TS + Vitest"
```

---

### Task 2: Типы и сетка

**Files:**
- Create: `src/core/types.ts`, `src/core/fixtures.ts`, `src/core/grid.ts`
- Test: `src/core/grid.test.ts`
- Delete: `src/smoke.test.ts`

- [ ] **Step 1: Создать `src/core/types.ts`**

```ts
export type Dir = 'up' | 'down' | 'left' | 'right';

export interface Cell {
  x: number;
  y: number;
}

export type Item =
  | { kind: 'letter'; at: Cell; letter: string }
  | { kind: 'picture'; at: Cell; letter: string }
  | { kind: 'apple'; at: Cell };

export type Task =
  | { type: 'reach' }
  | { type: 'deliverLetter'; letter: string }
  | { type: 'firstSound'; letter: string }
  | { type: 'buildWord'; word: string }
  | { type: 'countApples'; count: number };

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

- [ ] **Step 2: Создать `src/core/fixtures.ts`**

```ts
import type { Level } from './types';

export function makeLevel(over: Partial<Level> = {}): Level {
  return {
    id: 'test',
    district: 1,
    cols: 4,
    rows: 3,
    start: { x: 0, y: 1 },
    castle: { x: 3, y: 1 },
    obstacles: [],
    items: [],
    task: { type: 'reach' },
    ...over,
  };
}
```

- [ ] **Step 3: Написать падающий тест `src/core/grid.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { move, inBounds, isObstacle, itemAt, dirBetween, key } from './grid';
import { makeLevel } from './fixtures';

const level = makeLevel({
  obstacles: [{ x: 1, y: 0 }],
  items: [{ kind: 'letter', at: { x: 2, y: 1 }, letter: 'А' }],
});

describe('grid', () => {
  it('moves one cell in each direction', () => {
    expect(move({ x: 1, y: 1 }, 'up')).toEqual({ x: 1, y: 0 });
    expect(move({ x: 1, y: 1 }, 'down')).toEqual({ x: 1, y: 2 });
    expect(move({ x: 1, y: 1 }, 'left')).toEqual({ x: 0, y: 1 });
    expect(move({ x: 1, y: 1 }, 'right')).toEqual({ x: 2, y: 1 });
  });

  it('checks bounds', () => {
    expect(inBounds(level, { x: 0, y: 0 })).toBe(true);
    expect(inBounds(level, { x: 3, y: 2 })).toBe(true);
    expect(inBounds(level, { x: 4, y: 0 })).toBe(false);
    expect(inBounds(level, { x: 0, y: -1 })).toBe(false);
  });

  it('finds obstacles and items', () => {
    expect(isObstacle(level, { x: 1, y: 0 })).toBe(true);
    expect(isObstacle(level, { x: 1, y: 1 })).toBe(false);
    expect(itemAt(level, { x: 2, y: 1 })).toEqual(level.items[0]);
    expect(itemAt(level, { x: 0, y: 0 })).toBeUndefined();
  });

  it('finds direction between adjacent cells', () => {
    expect(dirBetween({ x: 1, y: 1 }, { x: 1, y: 0 })).toBe('up');
    expect(dirBetween({ x: 1, y: 1 }, { x: 0, y: 1 })).toBe('left');
    expect(dirBetween({ x: 1, y: 1 }, { x: 3, y: 1 })).toBeNull();
  });

  it('builds a stable key', () => {
    expect(key({ x: 2, y: 3 })).toBe('2,3');
  });
});
```

- [ ] **Step 4: Убедиться, что тест падает**

Run: `npm test -- src/core/grid.test.ts`
Expected: FAIL, `Failed to resolve import "./grid"`.

- [ ] **Step 5: Реализовать `src/core/grid.ts`**

```ts
import type { Cell, Dir, Item, Level } from './types';

export const ALL_DIRS: readonly Dir[] = ['up', 'right', 'down', 'left'];

const DELTA: Record<Dir, Cell> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export function move(c: Cell, d: Dir): Cell {
  return { x: c.x + DELTA[d].x, y: c.y + DELTA[d].y };
}

export function sameCell(a: Cell, b: Cell): boolean {
  return a.x === b.x && a.y === b.y;
}

export function key(c: Cell): string {
  return `${c.x},${c.y}`;
}

export function inBounds(level: Level, c: Cell): boolean {
  return c.x >= 0 && c.y >= 0 && c.x < level.cols && c.y < level.rows;
}

export function isObstacle(level: Level, c: Cell): boolean {
  return level.obstacles.some((o) => sameCell(o, c));
}

export function itemAt(level: Level, c: Cell): Item | undefined {
  return level.items.find((i) => sameCell(i.at, c));
}

export function dirBetween(from: Cell, to: Cell): Dir | null {
  return ALL_DIRS.find((d) => sameCell(move(from, d), to)) ?? null;
}

export function manhattan(a: Cell, b: Cell): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}
```

- [ ] **Step 6: Запустить тесты, удалить smoke-тест**

Run: `rm src/smoke.test.ts && npm test`
Expected: PASS, 5 tests.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(core): типы уровня и операции с сеткой"
```

---

### Task 3: Дорожка

**Files:**
- Create: `src/core/path.ts`
- Test: `src/core/path.test.ts`

- [ ] **Step 1: Написать падающий тест `src/core/path.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { pathCells, canStep, isComplete, connections } from './path';
import { makeLevel } from './fixtures';

const level = makeLevel({ obstacles: [{ x: 1, y: 0 }] });

describe('path', () => {
  it('lists cells from start following dirs', () => {
    expect(pathCells(level, ['right', 'down'])).toEqual([
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
    ]);
  });

  it('refuses steps off the board', () => {
    expect(canStep(level, [], 'left')).toBe(false);
  });

  it('refuses steps onto obstacles', () => {
    expect(canStep(level, ['right'], 'up')).toBe(false);
  });

  it('refuses steps onto its own path', () => {
    expect(canStep(level, ['right', 'down', 'left'], 'up')).toBe(false);
  });

  it('allows steps onto free cells', () => {
    expect(canStep(level, ['right'], 'right')).toBe(true);
  });

  it('is complete on the castle and refuses further steps', () => {
    const dirs = ['right', 'right', 'right'] as const;
    expect(isComplete(level, dirs)).toBe(true);
    expect(isComplete(level, ['right'])).toBe(false);
    expect(canStep(level, dirs, 'down')).toBe(false);
  });

  it('reports connected sides of each cell', () => {
    const cells = pathCells(level, ['right', 'down']);
    expect(connections(cells, 0)).toEqual(['right']);
    expect(connections(cells, 1)).toEqual(['left', 'down']);
    expect(connections(cells, 2)).toEqual(['up']);
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/core/path.test.ts`
Expected: FAIL, `Failed to resolve import "./path"`.

- [ ] **Step 3: Реализовать `src/core/path.ts`**

```ts
import type { Cell, Dir, Level } from './types';
import { dirBetween, inBounds, isObstacle, move, sameCell } from './grid';

export function pathCells(level: Level, dirs: readonly Dir[]): Cell[] {
  const cells: Cell[] = [level.start];
  for (const d of dirs) cells.push(move(cells[cells.length - 1], d));
  return cells;
}

export function isComplete(level: Level, dirs: readonly Dir[]): boolean {
  const cells = pathCells(level, dirs);
  return sameCell(cells[cells.length - 1], level.castle);
}

export function canStep(level: Level, dirs: readonly Dir[], d: Dir): boolean {
  const cells = pathCells(level, dirs);
  const last = cells[cells.length - 1];
  if (sameCell(last, level.castle)) return false;
  const next = move(last, d);
  return inBounds(level, next) && !isObstacle(level, next) && !cells.some((c) => sameCell(c, next));
}

/** Стороны клетки i, к которым примыкает дорожка: сначала к предыдущей, потом к следующей. */
export function connections(cells: readonly Cell[], i: number): Dir[] {
  const sides: Dir[] = [];
  if (i > 0) {
    const d = dirBetween(cells[i], cells[i - 1]);
    if (d) sides.push(d);
  }
  if (i < cells.length - 1) {
    const d = dirBetween(cells[i], cells[i + 1]);
    if (d) sides.push(d);
  }
  return sides;
}
```

- [ ] **Step 4: Запустить тесты**

Run: `npm test`
Expected: PASS, все тесты.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(core): построение дорожки и проверка шага"
```

---

### Task 4: Прогон пони

**Files:**
- Create: `src/core/run.ts`
- Test: `src/core/run.test.ts`

- [ ] **Step 1: Написать падающий тест `src/core/run.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { run, collected } from './run';
import { makeLevel } from './fixtures';

const level = makeLevel({
  items: [{ kind: 'letter', at: { x: 1, y: 1 }, letter: 'А' }],
});

describe('run', () => {
  it('emits steps, pickups and arrival', () => {
    expect(run(level, ['right', 'right', 'right'])).toEqual([
      { type: 'step', at: { x: 1, y: 1 }, index: 0 },
      { type: 'pickup', item: level.items[0], index: 0 },
      { type: 'step', at: { x: 2, y: 1 }, index: 1 },
      { type: 'step', at: { x: 3, y: 1 }, index: 2 },
      { type: 'arrive' },
    ]);
  });

  it('ends with deadEnd when the path stops before the castle', () => {
    const events = run(level, ['right']);
    expect(events[events.length - 1]).toEqual({ type: 'deadEnd' });
  });

  it('treats an empty path as a dead end', () => {
    expect(run(level, [])).toEqual([{ type: 'deadEnd' }]);
  });

  it('collects picked items in order', () => {
    expect(collected(run(level, ['right', 'right', 'right']))).toEqual([level.items[0]]);
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/core/run.test.ts`
Expected: FAIL, `Failed to resolve import "./run"`.

- [ ] **Step 3: Реализовать `src/core/run.ts`**

```ts
import type { Cell, Dir, Item, Level } from './types';
import { itemAt, sameCell } from './grid';
import { pathCells } from './path';

export type RunEvent =
  | { type: 'step'; at: Cell; index: number }
  | { type: 'pickup'; item: Item; index: number }
  | { type: 'arrive' }
  | { type: 'deadEnd' };

/** index — номер стрелки в программе, на которой это произошло. */
export function run(level: Level, dirs: readonly Dir[]): RunEvent[] {
  const cells = pathCells(level, dirs);
  const events: RunEvent[] = [];
  for (let i = 1; i < cells.length; i++) {
    events.push({ type: 'step', at: cells[i], index: i - 1 });
    const item = itemAt(level, cells[i]);
    if (item) events.push({ type: 'pickup', item, index: i - 1 });
  }
  const last = cells[cells.length - 1];
  events.push(sameCell(last, level.castle) ? { type: 'arrive' } : { type: 'deadEnd' });
  return events;
}

export function collected(events: readonly RunEvent[]): Item[] {
  return events.flatMap((e) => (e.type === 'pickup' ? [e.item] : []));
}
```

- [ ] **Step 4: Запустить тесты**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(core): прогон пони по дорожке в виде событий"
```

---

### Task 5: Проверка задания

**Files:**
- Create: `src/core/tasks.ts`
- Test: `src/core/tasks.test.ts`

- [ ] **Step 1: Написать падающий тест `src/core/tasks.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { checkTask } from './tasks';
import type { Item } from './types';

const at = { x: 0, y: 0 };
const letter = (l: string): Item => ({ kind: 'letter', at, letter: l });
const picture = (l: string): Item => ({ kind: 'picture', at, letter: l });
const apple: Item = { kind: 'apple', at };

describe('checkTask', () => {
  it('reach is always ok', () => {
    expect(checkTask({ type: 'reach' }, [])).toEqual({ ok: true });
  });

  describe('deliverLetter', () => {
    const task = { type: 'deliverLetter', letter: 'А' } as const;
    it('ok with the right letter', () => {
      expect(checkTask(task, [letter('А')])).toEqual({ ok: true });
    });
    it('missing letter', () => {
      expect(checkTask(task, [])).toEqual({ ok: false, reason: { kind: 'missingLetter', want: 'А' } });
    });
    it('wrong letter', () => {
      expect(checkTask(task, [letter('О')])).toEqual({
        ok: false,
        reason: { kind: 'wrongLetter', got: 'О', want: 'А' },
      });
    });
    it('extra wrong letter alongside the right one', () => {
      expect(checkTask(task, [letter('А'), letter('У')])).toEqual({
        ok: false,
        reason: { kind: 'wrongLetter', got: 'У', want: 'А' },
      });
    });
  });

  describe('firstSound', () => {
    const task = { type: 'firstSound', letter: 'М' } as const;
    it('ok with the right picture', () => {
      expect(checkTask(task, [picture('М')])).toEqual({ ok: true });
    });
    it('missing picture', () => {
      expect(checkTask(task, [])).toEqual({ ok: false, reason: { kind: 'missingPicture', want: 'М' } });
    });
    it('wrong picture', () => {
      expect(checkTask(task, [picture('С')])).toEqual({
        ok: false,
        reason: { kind: 'wrongPicture', got: 'С', want: 'М' },
      });
    });
  });

  describe('buildWord', () => {
    const task = { type: 'buildWord', word: 'МАМА' } as const;
    it('ok when letters are in order', () => {
      expect(checkTask(task, ['М', 'А', 'М', 'А'].map(letter))).toEqual({ ok: true });
    });
    it('wrong order', () => {
      expect(checkTask(task, ['А', 'М', 'М', 'А'].map(letter))).toEqual({
        ok: false,
        reason: { kind: 'wrongWord', got: 'АММА', want: 'МАМА' },
      });
    });
  });

  describe('countApples', () => {
    const task = { type: 'countApples', count: 3 } as const;
    it('ok with exact count', () => {
      expect(checkTask(task, [apple, apple, apple])).toEqual({ ok: true });
    });
    it('wrong count', () => {
      expect(checkTask(task, [apple, apple])).toEqual({
        ok: false,
        reason: { kind: 'wrongCount', got: 2, want: 3 },
      });
    });
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/core/tasks.test.ts`
Expected: FAIL, `Failed to resolve import "./tasks"`.

- [ ] **Step 3: Реализовать `src/core/tasks.ts`**

```ts
import type { Item, Task } from './types';

export type Reason =
  | { kind: 'missingLetter'; want: string }
  | { kind: 'wrongLetter'; got: string; want: string }
  | { kind: 'missingPicture'; want: string }
  | { kind: 'wrongPicture'; got: string; want: string }
  | { kind: 'wrongWord'; got: string; want: string }
  | { kind: 'wrongCount'; got: number; want: number };

export type Verdict = { ok: true } | { ok: false; reason: Reason };

const OK: Verdict = { ok: true };
const fail = (reason: Reason): Verdict => ({ ok: false, reason });

function lettersOf(items: readonly Item[], kind: 'letter' | 'picture'): string[] {
  return items.flatMap((i) => (i.kind === kind ? [i.letter] : []));
}

export function checkTask(task: Task, items: readonly Item[]): Verdict {
  switch (task.type) {
    case 'reach':
      return OK;
    case 'deliverLetter': {
      const got = lettersOf(items, 'letter');
      if (got.length === 0) return fail({ kind: 'missingLetter', want: task.letter });
      const wrong = got.find((l) => l !== task.letter);
      return wrong ? fail({ kind: 'wrongLetter', got: wrong, want: task.letter }) : OK;
    }
    case 'firstSound': {
      const got = lettersOf(items, 'picture');
      if (got.length === 0) return fail({ kind: 'missingPicture', want: task.letter });
      const wrong = got.find((l) => l !== task.letter);
      return wrong ? fail({ kind: 'wrongPicture', got: wrong, want: task.letter }) : OK;
    }
    case 'buildWord': {
      const got = lettersOf(items, 'letter').join('');
      return got === task.word ? OK : fail({ kind: 'wrongWord', got, want: task.word });
    }
    case 'countApples': {
      const got = items.filter((i) => i.kind === 'apple').length;
      return got === task.count ? OK : fail({ kind: 'wrongCount', got, want: task.count });
    }
  }
}
```

- [ ] **Step 4: Запустить тесты**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(core): проверка заданий всех типов"
```

---

### Task 6: Солвер, подсказка, звёзды

**Files:**
- Create: `src/core/solver.ts`, `src/core/stars.ts`
- Test: `src/core/solver.test.ts`, `src/core/stars.test.ts`

Солвер — итеративное углубление (IDDFS) по дорожкам без самопересечений с отсечением по манхэттенскому расстоянию до замка. Для полей до 7×5 с короткими решениями этого достаточно.

- [ ] **Step 1: Написать падающий тест `src/core/solver.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { solve, hint } from './solver';
import { makeLevel } from './fixtures';
import { pathCells } from './path';
import { checkTask } from './tasks';
import { collected, run } from './run';

const letterLevel = makeLevel({
  items: [{ kind: 'letter', at: { x: 1, y: 0 }, letter: 'А' }],
  task: { type: 'deliverLetter', letter: 'А' },
});

describe('solve', () => {
  it('finds the straight shortest path', () => {
    expect(solve(makeLevel())).toEqual(['right', 'right', 'right']);
  });

  it('goes around obstacles', () => {
    expect(solve(makeLevel({ obstacles: [{ x: 1, y: 1 }] }))).toHaveLength(5);
  });

  it('detours through the required letter', () => {
    const sol = solve(letterLevel)!;
    expect(sol).toHaveLength(5);
    expect(checkTask(letterLevel.task, collected(run(letterLevel, sol)))).toEqual({ ok: true });
  });

  it('avoids a wrong letter on the straight line', () => {
    const level = makeLevel({
      items: [
        { kind: 'letter', at: { x: 1, y: 1 }, letter: 'О' },
        { kind: 'letter', at: { x: 1, y: 2 }, letter: 'А' },
      ],
      task: { type: 'deliverLetter', letter: 'А' },
    });
    const sol = solve(level)!;
    expect(sol).toHaveLength(5);
    expect(pathCells(level, sol)).not.toContainEqual({ x: 1, y: 1 });
  });

  it('returns null when the castle is walled off', () => {
    const level = makeLevel({ obstacles: [{ x: 2, y: 0 }, { x: 2, y: 1 }, { x: 2, y: 2 }] });
    expect(solve(level)).toBeNull();
  });

  it('keeps the given prefix', () => {
    const sol = solve(makeLevel(), ['up'])!;
    expect(sol[0]).toBe('up');
    expect(sol).toHaveLength(5);
  });
});

describe('hint', () => {
  it('suggests the next step', () => {
    expect(hint(makeLevel(), [])).toEqual({ kind: 'step', dir: 'right' });
  });

  it('suggests undo when the current path cannot succeed', () => {
    expect(hint(letterLevel, ['right', 'right'])).toEqual({ kind: 'undo' });
  });

  it('suggests undo when a complete path fails the task', () => {
    expect(hint(letterLevel, ['right', 'right', 'right'])).toEqual({ kind: 'undo' });
  });

  it('reports done for a complete correct path', () => {
    expect(hint(makeLevel(), ['right', 'right', 'right'])).toEqual({ kind: 'done' });
  });
});
```

- [ ] **Step 2: Написать падающий тест `src/core/stars.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { starsFor } from './stars';

describe('starsFor', () => {
  it('gives 3 for the shortest path', () => {
    expect(starsFor(5, 5)).toBe(3);
  });
  it('gives 2 for up to 2 extra steps', () => {
    expect(starsFor(7, 5)).toBe(2);
  });
  it('gives 1 otherwise', () => {
    expect(starsFor(9, 5)).toBe(1);
  });
});
```

- [ ] **Step 3: Убедиться, что тесты падают**

Run: `npm test -- src/core/solver.test.ts src/core/stars.test.ts`
Expected: FAIL, `Failed to resolve import "./solver"` и `"./stars"`.

- [ ] **Step 4: Реализовать `src/core/stars.ts`**

```ts
export type Stars = 1 | 2 | 3;

export function starsFor(pathLength: number, shortest: number): Stars {
  if (pathLength <= shortest) return 3;
  if (pathLength <= shortest + 2) return 2;
  return 1;
}
```

- [ ] **Step 5: Реализовать `src/core/solver.ts`**

```ts
import type { Cell, Dir, Level } from './types';
import { ALL_DIRS, inBounds, isObstacle, key, manhattan, move, sameCell } from './grid';
import { pathCells } from './path';
import { collected, run } from './run';
import { checkTask } from './tasks';

function succeeds(level: Level, dirs: readonly Dir[]): boolean {
  return checkTask(level.task, collected(run(level, dirs))).ok;
}

function dfs(level: Level, dirs: Dir[], last: Cell, visited: Set<string>, limit: number): Dir[] | null {
  if (dirs.length + manhattan(last, level.castle) > limit) return null;
  for (const d of ALL_DIRS) {
    const next = move(last, d);
    if (!inBounds(level, next) || isObstacle(level, next) || visited.has(key(next))) continue;
    dirs.push(d);
    if (sameCell(next, level.castle)) {
      if (succeeds(level, dirs)) return [...dirs];
    } else {
      visited.add(key(next));
      const found = dfs(level, dirs, next, visited, limit);
      visited.delete(key(next));
      if (found) return found;
    }
    dirs.pop();
  }
  return null;
}

/** Кратчайшее правильное решение, начинающееся с prefix, или null. */
export function solve(level: Level, prefix: readonly Dir[] = []): Dir[] | null {
  const cells = pathCells(level, prefix);
  const last = cells[cells.length - 1];
  if (sameCell(last, level.castle)) return succeeds(level, prefix) ? [...prefix] : null;
  const visited = new Set(cells.map(key));
  const maxLen = level.cols * level.rows;
  for (let limit = prefix.length + manhattan(last, level.castle); limit <= maxLen; limit++) {
    const found = dfs(level, [...prefix], last, visited, limit);
    if (found) return found;
  }
  return null;
}

export type Hint = { kind: 'step'; dir: Dir } | { kind: 'undo' } | { kind: 'done' };

export function hint(level: Level, dirs: readonly Dir[]): Hint {
  const sol = solve(level, dirs);
  if (!sol) return { kind: 'undo' };
  if (sol.length === dirs.length) return { kind: 'done' };
  return { kind: 'step', dir: sol[dirs.length] };
}
```

- [ ] **Step 6: Запустить тесты**

Run: `npm test`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(core): солвер кратчайшего пути, подсказка и звёзды"
```

---

### Task 7: Азбука и фразы

**Files:**
- Create: `src/content/alphabet.ts`, `src/content/phrases.ts`
- Test: `src/content/alphabet.test.ts`, `src/content/phrases.test.ts`

- [ ] **Step 1: Написать падающий тест `src/content/alphabet.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { ALPHABET, letterInfo } from './alphabet';

describe('alphabet', () => {
  it('has 15 unique letters, 3 per district 1..5', () => {
    expect(ALPHABET).toHaveLength(15);
    expect(new Set(ALPHABET.map((l) => l.letter)).size).toBe(15);
    for (let d = 1; d <= 5; d++) {
      expect(ALPHABET.filter((l) => l.district === d)).toHaveLength(3);
    }
  });

  it('has non-empty lowercase voice variants and a word for every letter', () => {
    for (const l of ALPHABET) {
      expect(l.voice.length).toBeGreaterThan(0);
      for (const v of l.voice) expect(v).toBe(v.toLowerCase());
      expect(l.word.length).toBeGreaterThan(0);
    }
  });

  it('looks up letters and throws on unknown', () => {
    expect(letterInfo('М').word).toBe('мяч');
    expect(() => letterInfo('Я')).toThrow();
  });
});
```

- [ ] **Step 2: Написать падающий тест `src/content/phrases.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { taskPrompt, reasonPhrase, itemPhrase } from './phrases';

describe('phrases', () => {
  it('prompts every task type', () => {
    expect(taskPrompt({ type: 'reach' })).toBe('Построй дорожку до замка!');
    expect(taskPrompt({ type: 'deliverLetter', letter: 'А' })).toBe('Привези букву А!');
    expect(taskPrompt({ type: 'firstSound', letter: 'М' })).toBe('Привези то, что начинается на звук М!');
    expect(taskPrompt({ type: 'buildWord', word: 'МАМА' })).toBe('Собери слово мама!');
    expect(taskPrompt({ type: 'countApples', count: 1 })).toBe('Собери 1 яблочко!');
    expect(taskPrompt({ type: 'countApples', count: 3 })).toBe('Собери 3 яблочка!');
    expect(taskPrompt({ type: 'countApples', count: 5 })).toBe('Собери 5 яблочек!');
  });

  it('explains mistakes', () => {
    expect(reasonPhrase({ kind: 'wrongLetter', got: 'О', want: 'А' })).toBe(
      'Это буква О. А нам нужна буква А.',
    );
    expect(reasonPhrase({ kind: 'missingLetter', want: 'А' })).toBe(
      'Мы не взяли букву А. Проведи дорожку через неё!',
    );
    expect(reasonPhrase({ kind: 'wrongCount', got: 2, want: 3 })).toBe(
      'У нас 2 яблочка, а нужно 3.',
    );
  });

  it('names an item the azbuka way', () => {
    expect(itemPhrase({ kind: 'letter', at: { x: 0, y: 0 }, letter: 'А' })).toBe('А — арбуз.');
    expect(itemPhrase({ kind: 'picture', at: { x: 0, y: 0 }, letter: 'М' })).toBe('Мяч.');
    expect(itemPhrase({ kind: 'apple', at: { x: 0, y: 0 } })).toBe('Яблочко!');
  });
});
```

- [ ] **Step 3: Убедиться, что тесты падают**

Run: `npm test -- src/content`
Expected: FAIL, не найдены `./alphabet` и `./phrases`.

- [ ] **Step 4: Реализовать `src/content/alphabet.ts`**

```ts
export type PictureId =
  | 'watermelon' | 'duck' | 'cloud' | 'cheese' | 'eskimo'
  | 'ball' | 'sun' | 'hamster' | 'balloon' | 'moon'
  | 'note' | 'fish' | 'cat' | 'cake' | 'needle';

export interface LetterInfo {
  letter: string;
  district: number;
  picture: PictureId;
  word: string;
  /** Что засчитывается при голосовом ответе: звук или название буквы (не слова). */
  voice: string[];
}

export const ALPHABET: LetterInfo[] = [
  { letter: 'А', district: 1, picture: 'watermelon', word: 'арбуз', voice: ['а', 'аа'] },
  { letter: 'У', district: 1, picture: 'duck', word: 'утка', voice: ['у', 'уу'] },
  { letter: 'О', district: 1, picture: 'cloud', word: 'облако', voice: ['о', 'оо'] },
  { letter: 'Ы', district: 2, picture: 'cheese', word: 'сыр', voice: ['ы', 'ыы'] },
  { letter: 'Э', district: 2, picture: 'eskimo', word: 'эскимо', voice: ['э', 'ээ'] },
  { letter: 'М', district: 2, picture: 'ball', word: 'мяч', voice: ['м', 'мм', 'мэ', 'мы', 'эм'] },
  { letter: 'С', district: 3, picture: 'sun', word: 'солнце', voice: ['с', 'сс', 'сэ', 'эс'] },
  { letter: 'Х', district: 3, picture: 'hamster', word: 'хомяк', voice: ['х', 'хэ', 'ха', 'хы'] },
  { letter: 'Ш', district: 3, picture: 'balloon', word: 'шар', voice: ['ш', 'шш', 'ша', 'шэ'] },
  { letter: 'Л', district: 4, picture: 'moon', word: 'луна', voice: ['л', 'ль', 'лэ', 'эль', 'эл'] },
  { letter: 'Н', district: 4, picture: 'note', word: 'нота', voice: ['н', 'нэ', 'эн'] },
  { letter: 'Р', district: 4, picture: 'fish', word: 'рыба', voice: ['р', 'рр', 'рэ', 'эр'] },
  { letter: 'К', district: 5, picture: 'cat', word: 'кот', voice: ['к', 'ка', 'кэ'] },
  { letter: 'Т', district: 5, picture: 'cake', word: 'торт', voice: ['т', 'тэ'] },
  { letter: 'И', district: 5, picture: 'needle', word: 'игла', voice: ['и', 'ии'] },
];

const BY_LETTER = new Map(ALPHABET.map((l) => [l.letter, l]));

export function letterInfo(letter: string): LetterInfo {
  const info = BY_LETTER.get(letter);
  if (!info) throw new Error(`Unknown letter: ${letter}`);
  return info;
}
```

- [ ] **Step 5: Реализовать `src/content/phrases.ts`**

```ts
import type { Item, Task } from '../core/types';
import type { Reason } from '../core/tasks';
import { letterInfo } from './alphabet';

export const DEAD_END_PHRASE = 'Дорожка закончилась. Давай достроим!';
export const WIN_PHRASE = 'Ура! Молодец!';

function apples(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'яблочко';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'яблочка';
  return 'яблочек';
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function taskPrompt(task: Task): string {
  switch (task.type) {
    case 'reach':
      return 'Построй дорожку до замка!';
    case 'deliverLetter':
      return `Привези букву ${task.letter}!`;
    case 'firstSound':
      return `Привези то, что начинается на звук ${task.letter}!`;
    case 'buildWord':
      return `Собери слово ${task.word.toLowerCase()}!`;
    case 'countApples':
      return `Собери ${task.count} ${apples(task.count)}!`;
  }
}

export function reasonPhrase(reason: Reason): string {
  switch (reason.kind) {
    case 'missingLetter':
      return `Мы не взяли букву ${reason.want}. Проведи дорожку через неё!`;
    case 'wrongLetter':
      return `Это буква ${reason.got}. А нам нужна буква ${reason.want}.`;
    case 'missingPicture':
      return `Найди то, что начинается на звук ${reason.want}!`;
    case 'wrongPicture':
      return `${capitalize(letterInfo(reason.got).word)} начинается на звук ${reason.got}. А нам нужен звук ${reason.want}.`;
    case 'wrongWord':
      return `Получилось не то слово. Собери слово ${reason.want.toLowerCase()} по порядку!`;
    case 'wrongCount':
      return `У нас ${reason.got} ${apples(reason.got)}, а нужно ${reason.want}.`;
  }
}

export function itemPhrase(item: Item): string {
  switch (item.kind) {
    case 'letter':
      return `${item.letter} — ${letterInfo(item.letter).word}.`;
    case 'picture':
      return `${capitalize(letterInfo(item.letter).word)}.`;
    case 'apple':
      return 'Яблочко!';
  }
}
```

- [ ] **Step 6: Запустить тесты**

Run: `npm test`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(content): азбука из 15 букв и фразы для озвучки"
```

---

### Task 8: Уровни района 1 и тест контента

**Files:**
- Create: `src/content/levels/district1.ts`, `src/content/levels/index.ts`
- Test: `src/content/levels/levels.test.ts`

- [ ] **Step 1: Написать падающий тест `src/content/levels/levels.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { LEVELS } from './index';
import { solve } from '../../core/solver';
import { inBounds, key } from '../../core/grid';
import { letterInfo } from '../alphabet';
import type { Level } from '../../core/types';

function lettersUsed(level: Level): string[] {
  const fromItems = level.items.flatMap((i) => (i.kind === 'apple' ? [] : [i.letter]));
  const t = level.task;
  const fromTask =
    t.type === 'deliverLetter' || t.type === 'firstSound' ? [t.letter] : t.type === 'buildWord' ? [...t.word] : [];
  return [...fromItems, ...fromTask];
}

describe('levels', () => {
  it('have unique ids', () => {
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
  });

  for (const level of LEVELS) {
    describe(level.id, () => {
      it('is solvable', () => {
        expect(solve(level)).not.toBeNull();
      });

      it('keeps every object on the board without overlaps', () => {
        const cells = [level.start, level.castle, ...level.obstacles, ...level.items.map((i) => i.at)];
        for (const c of cells) expect(inBounds(level, c)).toBe(true);
        expect(new Set(cells.map(key)).size).toBe(cells.length);
      });

      it('uses only letters learned so far', () => {
        for (const l of lettersUsed(level)) {
          expect(letterInfo(l).district).toBeLessThanOrEqual(level.district);
        }
      });
    });
  }
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/content/levels`
Expected: FAIL, `Failed to resolve import "./index"`.

- [ ] **Step 3: Создать `src/content/levels/district1.ts`**

Координаты: x — вправо, y — вниз, от 0.

```ts
import type { Level } from '../../core/types';

export const DISTRICT_1: Level[] = [
  {
    id: 'd1-1', district: 1, cols: 4, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 3, y: 1 },
    obstacles: [], items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd1-2', district: 1, cols: 4, rows: 3,
    start: { x: 0, y: 0 }, castle: { x: 3, y: 2 },
    obstacles: [{ x: 1, y: 0 }, { x: 1, y: 1 }], items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd1-3', district: 1, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 0 }, { x: 2, y: 1 }], items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd1-4', district: 1, cols: 4, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 3, y: 1 },
    obstacles: [],
    items: [
      { kind: 'letter', at: { x: 1, y: 0 }, letter: 'А' },
      { kind: 'letter', at: { x: 1, y: 2 }, letter: 'О' },
    ],
    task: { type: 'deliverLetter', letter: 'А' },
  },
  {
    id: 'd1-5', district: 1, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'У' },
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'А' },
    ],
    task: { type: 'deliverLetter', letter: 'У' },
  },
  {
    id: 'd1-6', district: 1, cols: 5, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 4, y: 3 },
    obstacles: [{ x: 1, y: 1 }, { x: 2, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 3, y: 0 }, letter: 'О' },
      { kind: 'letter', at: { x: 1, y: 2 }, letter: 'У' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'А' },
    ],
    task: { type: 'deliverLetter', letter: 'О' },
  },
  {
    id: 'd1-7', district: 1, cols: 5, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 4, y: 0 },
    obstacles: [{ x: 1, y: 1 }, { x: 3, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 0, y: 0 }, letter: 'А' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'О' },
      { kind: 'letter', at: { x: 4, y: 2 }, letter: 'У' },
    ],
    task: { type: 'deliverLetter', letter: 'А' },
  },
];
```

- [ ] **Step 4: Создать `src/content/levels/index.ts`**

```ts
import type { Level } from '../../core/types';
import { DISTRICT_1 } from './district1';

export const LEVELS: Level[] = [...DISTRICT_1];
```

- [ ] **Step 5: Запустить тесты**

Run: `npm test`
Expected: PASS (по 3 теста на каждый из 7 уровней + уникальность id).

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(content): 7 уровней Облачной долины и тест проходимости"
```

---

### Task 9: Сохранение и прогресс

**Files:**
- Create: `src/storage/save.ts`, `src/storage/progress.ts`
- Test: `src/storage/save.test.ts`, `src/storage/progress.test.ts`

- [ ] **Step 1: Написать падающий тест `src/storage/save.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { load, persist, emptySave, SAVE_KEY, type KV } from './save';

function memory(initial: Record<string, string> = {}): KV {
  const data = { ...initial };
  return {
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => {
      data[k] = v;
    },
  };
}

describe('save', () => {
  it('returns an empty save when nothing is stored', () => {
    expect(load(memory())).toEqual(emptySave());
  });

  it('round-trips data', () => {
    const kv = memory();
    persist({ version: 1, levels: { 'd1-1': 3 } }, kv);
    expect(load(kv)).toEqual({ version: 1, levels: { 'd1-1': 3 } });
  });

  it('starts clean on broken json or unknown version', () => {
    expect(load(memory({ [SAVE_KEY]: '{oops' }))).toEqual(emptySave());
    expect(load(memory({ [SAVE_KEY]: '{"version":99,"levels":{}}' }))).toEqual(emptySave());
  });

  it('drops invalid star values', () => {
    const kv = memory({ [SAVE_KEY]: '{"version":1,"levels":{"a":2,"b":7,"c":"x"}}' });
    expect(load(kv)).toEqual({ version: 1, levels: { a: 2 } });
  });

  it('works without storage', () => {
    expect(load(null)).toEqual(emptySave());
    expect(() => persist(emptySave(), null)).not.toThrow();
  });

  it('swallows storage errors', () => {
    const broken: KV = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('full');
      },
    };
    expect(load(broken)).toEqual(emptySave());
    expect(() => persist(emptySave(), broken)).not.toThrow();
  });
});
```

- [ ] **Step 2: Написать падающий тест `src/storage/progress.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { recordResult, isUnlocked, currentIndex } from './progress';
import { emptySave } from './save';
import { makeLevel } from '../core/fixtures';

const levels = [makeLevel({ id: 'a' }), makeLevel({ id: 'b' }), makeLevel({ id: 'c' })];

describe('progress', () => {
  it('keeps the best stars', () => {
    const s1 = recordResult(emptySave(), 'a', 2);
    expect(recordResult(s1, 'a', 1).levels.a).toBe(2);
    expect(recordResult(s1, 'a', 3).levels.a).toBe(3);
  });

  it('unlocks the first level and the one after a completed level', () => {
    const save = recordResult(emptySave(), 'a', 1);
    expect(isUnlocked(levels, emptySave(), 0)).toBe(true);
    expect(isUnlocked(levels, emptySave(), 1)).toBe(false);
    expect(isUnlocked(levels, save, 1)).toBe(true);
    expect(isUnlocked(levels, save, 2)).toBe(false);
  });

  it('points to the first unfinished level, or the last one', () => {
    expect(currentIndex(levels, emptySave())).toBe(0);
    const save = recordResult(recordResult(emptySave(), 'a', 1), 'b', 3);
    expect(currentIndex(levels, save)).toBe(2);
    expect(currentIndex(levels, recordResult(save, 'c', 1))).toBe(2);
  });
});
```

- [ ] **Step 3: Убедиться, что тесты падают**

Run: `npm test -- src/storage`
Expected: FAIL, не найдены `./save` и `./progress`.

- [ ] **Step 4: Реализовать `src/storage/save.ts`**

```ts
export const SAVE_KEY = 'pony-abc/save';

export interface SaveData {
  version: 1;
  /** id уровня → лучшие звёзды 1..3 */
  levels: Record<string, number>;
}

export interface KV {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const emptySave = (): SaveData => ({ version: 1, levels: {} });

export function defaultStorage(): KV | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

function sanitizeLevels(raw: unknown): Record<string, number> {
  if (typeof raw !== 'object' || raw === null) return {};
  const out: Record<string, number> = {};
  for (const [id, stars] of Object.entries(raw)) {
    if (typeof stars === 'number' && Number.isInteger(stars) && stars >= 1 && stars <= 3) out[id] = stars;
  }
  return out;
}

export function load(storage: KV | null = defaultStorage()): SaveData {
  if (!storage) return emptySave();
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return emptySave();
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null || (data as { version?: unknown }).version !== 1) {
      return emptySave();
    }
    return { version: 1, levels: sanitizeLevels((data as { levels?: unknown }).levels) };
  } catch {
    return emptySave();
  }
}

export function persist(data: SaveData, storage: KV | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // нет места или запрещено — играем без сохранения
  }
}
```

- [ ] **Step 5: Реализовать `src/storage/progress.ts`**

```ts
import type { Level } from '../core/types';
import type { SaveData } from './save';

export function recordResult(save: SaveData, levelId: string, stars: number): SaveData {
  const prev = save.levels[levelId] ?? 0;
  return { ...save, levels: { ...save.levels, [levelId]: Math.max(prev, stars) } };
}

export function isUnlocked(levels: readonly Level[], save: SaveData, index: number): boolean {
  return index === 0 || (save.levels[levels[index - 1].id] ?? 0) > 0;
}

export function currentIndex(levels: readonly Level[], save: SaveData): number {
  const i = levels.findIndex((l) => !(save.levels[l.id] > 0));
  return i === -1 ? levels.length - 1 : i;
}
```

- [ ] **Step 6: Запустить тесты**

Run: `npm test`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(storage): сохранение прогресса с защитой от ошибок"
```

---

### Task 10: Озвучка и звуки

**Files:**
- Create: `src/audio/speaker.ts`, `src/audio/sfx.ts`
- Test: `src/audio/speaker.test.ts`

Сам синтез и Web Audio проверяются вручную. Тестом покрываем выбор голоса.

- [ ] **Step 1: Написать падающий тест `src/audio/speaker.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { pickRussianVoice } from './speaker';

const voice = (name: string, lang: string) => ({ name, lang }) as SpeechSynthesisVoice;

describe('pickRussianVoice', () => {
  it('returns null when there is no Russian voice', () => {
    expect(pickRussianVoice([voice('Alex', 'en-US')])).toBeNull();
  });

  it('prefers Milena, then Google, then any Russian voice', () => {
    const yuri = voice('Yuri', 'ru-RU');
    const google = voice('Google русский', 'ru-RU');
    const milena = voice('Milena', 'ru_RU');
    expect(pickRussianVoice([yuri])).toBe(yuri);
    expect(pickRussianVoice([yuri, google])).toBe(google);
    expect(pickRussianVoice([yuri, google, milena])).toBe(milena);
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npm test -- src/audio`
Expected: FAIL, `Failed to resolve import "./speaker"`.

- [ ] **Step 3: Реализовать `src/audio/speaker.ts`**

```ts
export interface Speaker {
  /** Говорит фразу; промис завершается по окончании (или сразу, если речь недоступна). */
  say(text: string): Promise<void>;
  cancel(): void;
}

export const silentSpeaker: Speaker = {
  say: async () => {},
  cancel: () => {},
};

const PREFERRED = ['milena', 'google'];

export function pickRussianVoice(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const ru = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('ru'));
  for (const name of PREFERRED) {
    const v = ru.find((x) => x.name.toLowerCase().includes(name));
    if (v) return v;
  }
  return ru[0] ?? null;
}

const SAFETY_TIMEOUT_MS = 10_000;

export function createWebSpeaker(rate = 0.9): Speaker {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return silentSpeaker;
  const synth = window.speechSynthesis;
  return {
    say(text) {
      return new Promise((resolve) => {
        synth.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ru-RU';
        u.rate = rate;
        const v = pickRussianVoice(synth.getVoices());
        if (v) u.voice = v;
        const done = () => resolve();
        u.onend = done;
        u.onerror = done;
        setTimeout(done, SAFETY_TIMEOUT_MS);
        synth.speak(u);
      });
    },
    cancel() {
      synth.cancel();
    },
  };
}
```

- [ ] **Step 4: Реализовать `src/audio/sfx.ts`**

```ts
export interface Sfx {
  step(): void;
  pop(): void;
  bump(): void;
  win(): void;
  sad(): void;
}

export function createSfx(): Sfx {
  let ctx: AudioContext | null = null;

  function audio(): AudioContext | null {
    if (typeof window === 'undefined' || !('AudioContext' in window)) return null;
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq: number, delay: number, duration: number, type: OscillatorType = 'sine', volume = 0.15) {
    const c = audio();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + duration);
  }

  return {
    step: () => tone(660, 0, 0.08, 'triangle', 0.08),
    pop: () => {
      tone(880, 0, 0.1);
      tone(1320, 0.08, 0.12);
    },
    bump: () => tone(140, 0, 0.18, 'square', 0.08),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3)),
    sad: () => {
      tone(440, 0, 0.25);
      tone(330, 0.22, 0.4);
    },
  };
}
```

- [ ] **Step 5: Запустить тесты и проверку типов**

Run: `npm test && npx tsc --noEmit`
Expected: PASS, без ошибок типов.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(audio): синтез речи с выбором русского голоса и звуки"
```

---

### Task 11: Спрайты темы «пони»

**Files:**
- Create: `src/theme/pony/Pony.tsx`, `src/theme/pony/Castle.tsx`, `src/theme/pony/Scenery.tsx`, `src/theme/pony/PathTile.tsx`, `src/theme/pony/pictures.tsx`, `src/theme/pony/Glade.tsx`

Все спрайты рисуются в локальной системе 100×100 и масштабируются до `size`. Положение задаёт родитель через `translate`. Тестов нет, проверка — визуально в Task 15.

- [ ] **Step 1: Создать `src/theme/pony/Pony.tsx`**

```tsx
export interface PonyColors {
  body: string;
  mane: string;
}

export const PONY_PINK: PonyColors = { body: '#fbcfe8', mane: '#a78bfa' };

export type PonyMood = 'idle' | 'happy' | 'sad';

interface Props {
  size: number;
  colors?: PonyColors;
  mood?: PonyMood;
}

const OUTLINE = '#db2777';

export function Pony({ size, colors = PONY_PINK, mood = 'idle' }: Props) {
  const line = { stroke: OUTLINE, strokeWidth: 1.5 };
  return (
    <g transform={`scale(${size / 100})`}>
      <g className={`pony pony--${mood}`}>
        <path d="M26 56 C 8 50, 6 74, 16 82 C 15 72, 20 64, 28 63 Z" fill={colors.mane} />
        {[32, 41, 58, 67].map((x) => (
          <rect key={x} x={x} y={64} width={7} height={22} rx={3} fill={colors.body} {...line} />
        ))}
        <ellipse cx={50} cy={60} rx={25} ry={14} fill={colors.body} {...line} />
        <path d="M62 54 L69 33 L80 37 L73 58 Z" fill={colors.body} />
        <ellipse cx={78} cy={32} rx={13} ry={10} fill={colors.body} {...line} />
        <path d="M71 25 L73 13 L79 23 Z" fill={colors.body} {...line} />
        <path d="M71 21 C 60 25, 57 40, 62 53 C 66 45, 66 34, 75 27 Z" fill={colors.mane} />
        <circle cx={82} cy={30} r={3} fill="#1f2937" />
        <circle cx={83} cy={29} r={1} fill="#fff" />
        <circle cx={85} cy={36} r={2.5} fill="#f9a8d4" />
      </g>
    </g>
  );
}
```

- [ ] **Step 2: Создать `src/theme/pony/Castle.tsx`**

```tsx
export function Castle({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <rect x={20} y={42} width={60} height={46} fill="#fde68a" stroke="#d97706" strokeWidth={2} />
      <rect x={12} y={32} width={18} height={56} fill="#fef3c7" stroke="#d97706" strokeWidth={2} />
      <rect x={70} y={32} width={18} height={56} fill="#fef3c7" stroke="#d97706" strokeWidth={2} />
      <polygon points="10,32 21,12 32,32" fill="#f472b6" />
      <polygon points="68,32 79,12 90,32" fill="#f472b6" />
      <polygon points="36,42 50,18 64,42" fill="#c084fc" />
      <line x1={50} y1={18} x2={50} y2={6} stroke="#d97706" strokeWidth={2} />
      <polygon points="50,6 62,10 50,14" fill="#f472b6" />
      <path d="M42 88 V72 a8 8 0 0 1 16 0 V88 Z" fill="#a78bfa" />
      <circle cx={21} cy={50} r={4} fill="#93c5fd" />
      <circle cx={79} cy={50} r={4} fill="#93c5fd" />
    </g>
  );
}
```

- [ ] **Step 3: Создать `src/theme/pony/Scenery.tsx`**

```tsx
export function Tree({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <rect x={44} y={58} width={12} height={28} rx={3} fill="#a16207" />
      <circle cx={50} cy={40} r={24} fill="#4ade80" />
      <circle cx={34} cy={52} r={14} fill="#22c55e" />
      <circle cx={66} cy={52} r={14} fill="#22c55e" />
      <circle cx={42} cy={34} r={4} fill="#f9a8d4" />
      <circle cx={60} cy={44} r={4} fill="#f9a8d4" />
    </g>
  );
}

export function Rock({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <ellipse cx={50} cy={64} rx={32} ry={20} fill="#cbd5e1" stroke="#94a3b8" strokeWidth={2} />
      <ellipse cx={40} cy={56} rx={10} ry={5} fill="#e2e8f0" />
    </g>
  );
}

export function Apple({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <circle cx={50} cy={56} r={22} fill="#ef4444" />
      <circle cx={42} cy={48} r={6} fill="#fca5a5" />
      <rect x={48} y={26} width={4} height={10} rx={2} fill="#78350f" />
      <ellipse cx={60} cy={30} rx={9} ry={5} fill="#22c55e" />
    </g>
  );
}
```

- [ ] **Step 4: Создать `src/theme/pony/PathTile.tsx`**

Плитка рисуется в абсолютных координатах поля: перемычки к соседям и облачко в центре.

```tsx
import type { Cell, Dir } from '../../core/types';

interface Props {
  at: Cell;
  size: number;
  sides: readonly Dir[];
}

export function PathTile({ at, size, sides }: Props) {
  const cx = at.x * size + size / 2;
  const cy = at.y * size + size / 2;
  const half = size / 2;
  const w = size * 0.4;
  const bridge = (s: Dir) => {
    switch (s) {
      case 'left':
        return { x: cx - half, y: cy - w / 2, width: half, height: w };
      case 'right':
        return { x: cx, y: cy - w / 2, width: half, height: w };
      case 'up':
        return { x: cx - w / 2, y: cy - half, width: w, height: half };
      case 'down':
        return { x: cx - w / 2, y: cy, width: w, height: half };
    }
  };
  const edge = (s: Dir) => {
    switch (s) {
      case 'left':
        return { x2: cx - half, y2: cy };
      case 'right':
        return { x2: cx + half, y2: cy };
      case 'up':
        return { x2: cx, y2: cy - half };
      case 'down':
        return { x2: cx, y2: cy + half };
    }
  };
  return (
    <g>
      {sides.map((s) => (
        <rect key={s} {...bridge(s)} fill="#fff" />
      ))}
      {sides.map((s) => (
        <line key={`l-${s}`} x1={cx} y1={cy} {...edge(s)} stroke="#f9a8d4" strokeWidth={5} strokeLinecap="round" />
      ))}
      <circle cx={cx} cy={cy} r={size * 0.28} fill="#fff" stroke="#f9a8d4" strokeWidth={3} />
    </g>
  );
}
```

- [ ] **Step 5: Создать `src/theme/pony/pictures.tsx`**

В этом плане — картинки букв района 1. Остальные добавит план 3.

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

export const PICTURES: Partial<Record<PictureId, ComponentType>> = {
  watermelon: Watermelon,
  duck: Duck,
  cloud: CloudPic,
};
```

- [ ] **Step 6: Создать `src/theme/pony/Glade.tsx`**

```tsx
import type { Item } from '../../core/types';
import { letterInfo } from '../../content/alphabet';
import { PICTURES } from './pictures';

type GladeItem = Extract<Item, { kind: 'letter' | 'picture' }>;

export function Glade({ item, size }: { item: GladeItem; size: number }) {
  const Pic = PICTURES[letterInfo(item.letter).picture];
  return (
    <g transform={`scale(${size / 100})`}>
      <circle cx={50} cy={50} r={42} fill="#fef9c3" stroke="#facc15" strokeWidth={3} />
      {[
        [18, 30],
        [82, 30],
        [20, 74],
        [80, 74],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={4} fill="#f472b6" />
      ))}
      {item.kind === 'letter' ? (
        <>
          <text x={36} y={64} textAnchor="middle" fontSize={42} fontWeight={800} fill="#7c3aed">
            {item.letter}
          </text>
          {Pic && (
            <g transform="translate(54 32) scale(0.36)">
              <Pic />
            </g>
          )}
        </>
      ) : (
        Pic && (
          <g transform="translate(20 20) scale(0.6)">
            <Pic />
          </g>
        )
      )}
    </g>
  );
}
```

- [ ] **Step 7: Проверка типов**

Run: `npx tsc --noEmit`
Expected: без ошибок.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(theme): SVG-спрайты пони, замка, дорожки и полянок"
```

---

### Task 12: Поле, лента программы, пульт

**Files:**
- Create: `src/ui/services.ts`, `src/ui/arrows.ts`, `src/ui/Board.tsx`, `src/ui/ProgramStrip.tsx`, `src/ui/Controls.tsx`, `src/ui/TaskBadge.tsx`

- [ ] **Step 1: Создать `src/ui/services.ts` и `src/ui/arrows.ts`**

`src/ui/services.ts`:
```ts
import { createWebSpeaker } from '../audio/speaker';
import { createSfx } from '../audio/sfx';

export const speaker = createWebSpeaker();
export const sfx = createSfx();
```

`src/ui/arrows.ts`:
```ts
import type { Dir } from '../core/types';

export const ARROW: Record<Dir, string> = { up: '⬆', down: '⬇', left: '⬅', right: '➡' };
```

- [ ] **Step 2: Создать `src/ui/Board.tsx`**

```tsx
import type { Cell, Item, Level } from '../core/types';
import { key } from '../core/grid';
import { connections } from '../core/path';
import { Pony, type PonyMood } from '../theme/pony/Pony';
import { Castle } from '../theme/pony/Castle';
import { Apple, Rock, Tree } from '../theme/pony/Scenery';
import { PathTile } from '../theme/pony/PathTile';
import { Glade } from '../theme/pony/Glade';

export const CELL = 110;

interface Props {
  level: Level;
  cells: readonly Cell[];
  ponyAt: Cell;
  picked: ReadonlySet<string>;
  hintCell: Cell | null;
  mood: PonyMood;
  onItemTap(item: Item): void;
}

const place = (c: Cell) => `translate(${c.x * CELL} ${c.y * CELL})`;

export function Board({ level, cells, ponyAt, picked, hintCell, mood, onItemTap }: Props) {
  const w = level.cols * CELL;
  const h = level.rows * CELL;
  const grid: Cell[] = [];
  for (let y = 0; y < level.rows; y++) for (let x = 0; x < level.cols; x++) grid.push({ x, y });

  return (
    <svg className="board" viewBox={`0 0 ${w} ${h}`}>
      <rect width={w} height={h} rx={24} fill="#bbf7d0" />
      {grid.map((c) => (
        <rect key={key(c)} x={c.x * CELL + 4} y={c.y * CELL + 4} width={CELL - 8} height={CELL - 8} rx={18} fill="#dcfce7" />
      ))}
      {cells.map((c, i) => (
        <PathTile key={key(c)} at={c} size={CELL} sides={connections(cells, i)} />
      ))}
      {level.obstacles.map((o) => (
        <g key={key(o)} transform={place(o)}>
          {(o.x + o.y) % 2 === 0 ? <Tree size={CELL} /> : <Rock size={CELL} />}
        </g>
      ))}
      {level.items
        .filter((it) => !picked.has(key(it.at)))
        .map((it) => (
          <g key={key(it.at)} className="board__item" transform={place(it.at)} onClick={() => onItemTap(it)}>
            {it.kind === 'apple' ? <Apple size={CELL} /> : <Glade item={it} size={CELL} />}
          </g>
        ))}
      <g transform={place(level.castle)}>
        <Castle size={CELL} />
      </g>
      {hintCell && (
        <circle className="board__hint" cx={hintCell.x * CELL + CELL / 2} cy={hintCell.y * CELL + CELL / 2} r={CELL / 2 - 10} />
      )}
      <g className="board__pony" style={{ transform: `translate(${ponyAt.x * CELL}px, ${ponyAt.y * CELL}px)` }}>
        <Pony size={CELL} mood={mood} />
      </g>
    </svg>
  );
}
```

- [ ] **Step 3: Создать `src/ui/ProgramStrip.tsx`**

```tsx
import type { Dir } from '../core/types';
import { ARROW } from './arrows';

export function ProgramStrip({ dirs, active }: { dirs: readonly Dir[]; active: number | null }) {
  return (
    <div className="strip" aria-label="Программа">
      {dirs.map((d, i) => (
        <span key={i} className={i === active ? 'strip__chip strip__chip--active' : 'strip__chip'}>
          {ARROW[d]}
        </span>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Создать `src/ui/Controls.tsx`**

```tsx
import type { Dir } from '../core/types';
import { ARROW } from './arrows';

interface Props {
  disabled: boolean;
  shakeDir: Dir | null;
  undoPulse: boolean;
  onDir(d: Dir): void;
  onUndo(): void;
  onClear(): void;
  onHint(): void;
  onGo(): void;
}

const LAYOUT: { dir: Dir; area: string; label: string }[] = [
  { dir: 'up', area: '1 / 2', label: 'Вверх' },
  { dir: 'left', area: '2 / 1', label: 'Влево' },
  { dir: 'down', area: '2 / 2', label: 'Вниз' },
  { dir: 'right', area: '2 / 3', label: 'Вправо' },
];

export function Controls({ disabled, shakeDir, undoPulse, onDir, onUndo, onClear, onHint, onGo }: Props) {
  return (
    <div className="controls">
      <div className="controls__tools">
        <button className={undoPulse ? 'btn btn--pulse' : 'btn'} disabled={disabled} onClick={onUndo} aria-label="Назад">
          ⟲
        </button>
        <button className="btn" disabled={disabled} onClick={onClear} aria-label="Очистить">
          🗑️
        </button>
        <button className="btn" disabled={disabled} onClick={onHint} aria-label="Подсказка">
          💡
        </button>
      </div>
      <div className="controls__cross">
        {LAYOUT.map(({ dir, area, label }) => (
          <button
            key={dir}
            className={shakeDir === dir ? 'btn btn--arrow shake' : 'btn btn--arrow'}
            style={{ gridArea: area }}
            disabled={disabled}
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

- [ ] **Step 5: Создать `src/ui/TaskBadge.tsx`**

```tsx
import type { Task } from '../core/types';

function TaskIcon({ task }: { task: Task }) {
  switch (task.type) {
    case 'reach':
      return <span>🏰</span>;
    case 'deliverLetter':
      return <span className="task__letter">{task.letter}</span>;
    case 'firstSound':
      return (
        <span>
          👄 <span className="task__letter">{task.letter}</span>
        </span>
      );
    case 'buildWord':
      return <span className="task__letter">{task.word}</span>;
    case 'countApples':
      return <span>{'🍎'.repeat(task.count)}</span>;
  }
}

export function TaskBadge({ task, onSpeak }: { task: Task; onSpeak(): void }) {
  return (
    <button className="task" onClick={onSpeak} aria-label="Повторить задание">
      <TaskIcon task={task} />
      <span>🔊</span>
    </button>
  );
}
```

- [ ] **Step 6: Проверка типов**

Run: `npx tsc --noEmit`
Expected: без ошибок.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(ui): поле, лента программы, пульт и значок задания"
```

---

### Task 13: Экран уровня

**Files:**
- Create: `src/ui/LevelScreen.tsx`, `src/ui/ResultOverlay.tsx`

- [ ] **Step 1: Создать `src/ui/ResultOverlay.tsx`**

```tsx
interface Props {
  stars: number;
  hasNext: boolean;
  onNext(): void;
  onReplay(): void;
  onMap(): void;
}

export function ResultOverlay({ stars, hasNext, onNext, onReplay, onMap }: Props) {
  return (
    <div className="overlay">
      <div className="overlay__card">
        <div className="stars">
          {[1, 2, 3].map((i) => (
            <span key={i} className={i <= stars ? 'star star--on' : 'star'} style={{ animationDelay: `${i * 0.2}s` }}>
              ★
            </span>
          ))}
        </div>
        <div className="overlay__buttons">
          <button className="btn btn--round" onClick={onReplay} aria-label="Ещё раз">
            🔁
          </button>
          <button className="btn btn--round" onClick={onMap} aria-label="Карта">
            🗺️
          </button>
          {hasNext && (
            <button className="btn btn--go" onClick={onNext} aria-label="Дальше">
              ▶
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Создать `src/ui/LevelScreen.tsx`**

```tsx
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Cell, Dir, Level } from '../core/types';
import { canStep, pathCells } from '../core/path';
import { collected, run } from '../core/run';
import { checkTask } from '../core/tasks';
import { hint, solve } from '../core/solver';
import { starsFor } from '../core/stars';
import { key, move } from '../core/grid';
import { DEAD_END_PHRASE, WIN_PHRASE, itemPhrase, reasonPhrase, taskPrompt } from '../content/phrases';
import type { PonyMood } from '../theme/pony/Pony';
import { sfx, speaker } from './services';
import { Board } from './Board';
import { Controls } from './Controls';
import { ProgramStrip } from './ProgramStrip';
import { ResultOverlay } from './ResultOverlay';
import { TaskBadge } from './TaskBadge';

const STEP_MS = 500;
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
  const [dirs, setDirs] = useState<Dir[]>([]);
  const [phase, setPhase] = useState<Phase>('build');
  const [ponyAt, setPonyAt] = useState<Cell>(level.start);
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [mood, setMood] = useState<PonyMood>('idle');
  const [hintCell, setHintCell] = useState<Cell | null>(null);
  const [undoPulse, setUndoPulse] = useState(false);
  const [shakeDir, setShakeDir] = useState<Dir | null>(null);
  const [stars, setStars] = useState(0);
  const alive = useRef(true);

  const shortest = useMemo(() => solve(level)?.length ?? Number.POSITIVE_INFINITY, [level]);
  const cells = useMemo(() => pathCells(level, dirs), [level, dirs]);

  useEffect(() => {
    alive.current = true;
    void speaker.say(taskPrompt(level.task));
    return () => {
      alive.current = false;
      speaker.cancel();
    };
  }, [level]);

  function clearHint() {
    setHintCell(null);
    setUndoPulse(false);
  }

  function addDir(d: Dir) {
    if (phase !== 'build') return;
    if (!canStep(level, dirs, d)) {
      sfx.bump();
      setShakeDir(d);
      setTimeout(() => setShakeDir(null), 400);
      return;
    }
    sfx.pop();
    clearHint();
    setDirs([...dirs, d]);
  }

  function undo() {
    if (phase !== 'build' || dirs.length === 0) return;
    clearHint();
    setDirs(dirs.slice(0, -1));
  }

  function clearAll() {
    if (phase !== 'build') return;
    clearHint();
    setDirs([]);
  }

  function showHint() {
    if (phase !== 'build') return;
    const h = hint(level, dirs);
    if (h.kind === 'step') {
      setUndoPulse(false);
      setHintCell(move(cells[cells.length - 1], h.dir));
    } else if (h.kind === 'undo') {
      setHintCell(null);
      setUndoPulse(true);
    }
  }

  function resetRun() {
    setPonyAt(level.start);
    setPicked(new Set());
    setActiveStep(null);
    setMood('idle');
    setPhase('build');
  }

  async function go() {
    if (phase !== 'build') return;
    clearHint();
    setPhase('running');
    setMood('idle');
    const events = run(level, dirs);
    for (const e of events) {
      if (!alive.current) return;
      if (e.type === 'step') {
        setPonyAt(e.at);
        setActiveStep(e.index);
        sfx.step();
        await wait(STEP_MS);
      } else if (e.type === 'pickup') {
        setPicked((p) => new Set(p).add(key(e.item.at)));
        sfx.pop();
        await wait(200);
      }
    }
    if (!alive.current) return;

    const last = events[events.length - 1];
    if (last.type === 'deadEnd') {
      setMood('sad');
      sfx.sad();
      await speaker.say(DEAD_END_PHRASE);
      if (alive.current) resetRun();
      return;
    }

    const verdict = checkTask(level.task, collected(events));
    if (!verdict.ok) {
      setMood('sad');
      sfx.sad();
      await speaker.say(reasonPhrase(verdict.reason));
      if (alive.current) resetRun();
      return;
    }

    const earned = starsFor(dirs.length, shortest);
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
        <TaskBadge task={level.task} onSpeak={() => void speaker.say(taskPrompt(level.task))} />
      </header>
      <Board
        level={level}
        cells={cells}
        ponyAt={ponyAt}
        picked={picked}
        hintCell={hintCell}
        mood={mood}
        onItemTap={(item) => void speaker.say(itemPhrase(item))}
      />
      <ProgramStrip dirs={dirs} active={activeStep} />
      <Controls
        disabled={phase !== 'build'}
        shakeDir={shakeDir}
        undoPulse={undoPulse}
        onDir={addDir}
        onUndo={undo}
        onClear={clearAll}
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

- [ ] **Step 3: Проверка типов**

Run: `npx tsc --noEmit`
Expected: без ошибок.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(ui): экран уровня с прогоном, подсказкой и итогом"
```

---

### Task 14: Карта, App и стили

**Files:**
- Create: `src/ui/MapScreen.tsx`
- Modify: `src/ui/App.tsx` (полная замена), `src/styles.css` (полная замена)

- [ ] **Step 1: Создать `src/ui/MapScreen.tsx`**

```tsx
import type { Level } from '../core/types';
import type { SaveData } from '../storage/save';
import { currentIndex, isUnlocked } from '../storage/progress';
import { Pony } from '../theme/pony/Pony';

const STEP_X = 150;
const PAD = 100;
const HEIGHT = 460;
const RAINBOW = ['#f87171', '#fbbf24', '#4ade80', '#60a5fa', '#c084fc'];

const pointFor = (i: number) => ({ x: PAD + i * STEP_X, y: HEIGHT / 2 + 40 + Math.sin(i * 1.2) * 110 });

interface Props {
  levels: readonly Level[];
  save: SaveData;
  onOpen(index: number): void;
}

export function MapScreen({ levels, save, onOpen }: Props) {
  const points = levels.map((_, i) => pointFor(i));
  const width = PAD * 2 + (levels.length - 1) * STEP_X;
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const current = currentIndex(levels, save);
  const here = points[current];

  return (
    <div className="map">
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
        {levels.map((lvl, i) => {
          const p = points[i];
          const stars = save.levels[lvl.id] ?? 0;
          const unlocked = isUnlocked(levels, save, i);
          const cls = ['map__node', !unlocked && 'map__node--locked', i === current && 'map__node--current']
            .filter(Boolean)
            .join(' ');
          return (
            <g
              key={lvl.id}
              className={cls}
              transform={`translate(${p.x} ${p.y})`}
              onClick={() => unlocked && onOpen(i)}
              role="button"
              aria-label={`Уровень ${i + 1}`}
            >
              <circle r={46} className="map__circle" />
              <text y={14} className="map__num">
                {unlocked ? i + 1 : '🔒'}
              </text>
              {stars > 0 && (
                <text y={80} className="map__stars">
                  {'★'.repeat(stars)}
                </text>
              )}
            </g>
          );
        })}
        <g transform={`translate(${here.x - 45} ${here.y - 140})`} pointerEvents="none">
          <Pony size={90} mood="happy" />
        </g>
      </svg>
    </div>
  );
}
```

- [ ] **Step 2: Заменить `src/ui/App.tsx`**

```tsx
import { useEffect, useState } from 'react';
import { LEVELS } from '../content/levels';
import { load, persist, type SaveData } from '../storage/save';
import { recordResult } from '../storage/progress';
import { LevelScreen } from './LevelScreen';
import { MapScreen } from './MapScreen';

type Screen = { name: 'map' } | { name: 'level'; index: number; attempt: number };

export function App() {
  const [save, setSave] = useState<SaveData>(() => load());
  const [screen, setScreen] = useState<Screen>({ name: 'map' });

  useEffect(() => {
    persist(save);
  }, [save]);

  if (screen.name === 'level') {
    const level = LEVELS[screen.index];
    return (
      <LevelScreen
        key={`${level.id}-${screen.attempt}`}
        level={level}
        hasNext={screen.index + 1 < LEVELS.length}
        onComplete={(stars) => setSave((s) => recordResult(s, level.id, stars))}
        onNext={() => setScreen({ name: 'level', index: screen.index + 1, attempt: 0 })}
        onReplay={() => setScreen({ ...screen, attempt: screen.attempt + 1 })}
        onMap={() => setScreen({ name: 'map' })}
      />
    );
  }

  return <MapScreen levels={LEVELS} save={save} onOpen={(index) => setScreen({ name: 'level', index, attempt: 0 })} />;
}
```

- [ ] **Step 3: Заменить `src/styles.css`**

```css
:root {
  --violet: #7c3aed;
  --pink: #f9a8d4;
  font-family: 'Nunito', system-ui, sans-serif;
}

* { box-sizing: border-box; }
html, body, #root { margin: 0; height: 100%; }
body {
  background: linear-gradient(#e0f2fe, #fdf2f8);
  user-select: none;
  -webkit-user-select: none;
}
svg text { font-family: 'Nunito', system-ui, sans-serif; }
button { font-family: inherit; cursor: pointer; }

.btn {
  border: none;
  border-radius: 24px;
  background: #fff;
  box-shadow: 0 6px 0 var(--pink);
  font-size: 40px;
  min-width: 88px;
  min-height: 88px;
  transition: transform 0.1s;
}
.btn:active:not(:disabled) { transform: translateY(4px); box-shadow: 0 2px 0 var(--pink); }
.btn:disabled { opacity: 0.4; cursor: default; }
.btn--round { border-radius: 50%; }
.btn--arrow { font-size: 48px; color: var(--violet); }
.btn--go {
  background: #4ade80;
  box-shadow: 0 6px 0 #16a34a;
  color: #fff;
  min-width: 150px;
  min-height: 110px;
  font-size: 60px;
}
.btn--pulse { animation: pulse 0.8s ease-in-out infinite; }
.shake { animation: shake 0.4s; }

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-8px); }
  75% { transform: translateX(8px); }
}
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.08); }
}
@keyframes hop {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}
@keyframes pop {
  from { transform: scale(0); }
  to { transform: scale(1); }
}

.level {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 16px;
  min-height: 100%;
}
.level__top { width: 100%; display: flex; justify-content: space-between; align-items: center; }

.task {
  display: flex;
  align-items: center;
  gap: 16px;
  border: none;
  background: #fff;
  border-radius: 28px;
  padding: 8px 24px;
  font-size: 44px;
  box-shadow: 0 6px 0 #c4b5fd;
}
.task__letter { font-weight: 800; color: var(--violet); font-size: 56px; }

.board { width: min(100%, 880px); max-height: 52vh; }
.board__item { cursor: pointer; }
.board__pony { transition: transform 0.45s ease-in-out; }
.board__hint { fill: none; stroke: #f59e0b; stroke-width: 6; stroke-dasharray: 12 10; }

.pony { transform-box: fill-box; transform-origin: center bottom; }
.pony--happy { animation: hop 0.5s ease-in-out infinite; }
.pony--sad { transform: rotate(6deg); }

.strip {
  display: flex;
  gap: 8px;
  min-height: 72px;
  max-width: 100%;
  overflow-x: auto;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 20px;
}
.strip__chip {
  font-size: 34px;
  width: 56px;
  height: 56px;
  flex: none;
  display: grid;
  place-items: center;
  background: #fff;
  border-radius: 14px;
  color: var(--violet);
  transition: transform 0.2s, background 0.2s;
}
.strip__chip--active { background: #fde68a; transform: scale(1.12); }

.controls { display: flex; align-items: center; gap: 40px; }
.controls__tools { display: flex; flex-direction: column; gap: 12px; }
.controls__cross {
  display: grid;
  grid-template-columns: repeat(3, 96px);
  grid-template-rows: repeat(2, 96px);
  gap: 8px;
}

.overlay {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(253, 242, 248, 0.85);
}
.overlay__card {
  background: #fff;
  border-radius: 40px;
  padding: 40px 56px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
  box-shadow: 0 12px 0 var(--pink);
}
.stars { display: flex; gap: 12px; }
.star { font-size: 96px; color: #e5e7eb; }
.star--on { color: #facc15; animation: pop 0.4s both; }
.overlay__buttons { display: flex; gap: 20px; align-items: center; }

.map { height: 100%; display: flex; align-items: center; overflow-x: auto; }
.map__svg { height: min(90vh, 560px); min-width: 100%; }
.map__node { cursor: pointer; }
.map__circle {
  fill: #fff;
  stroke: #f472b6;
  stroke-width: 6;
  transform-box: fill-box;
  transform-origin: center;
}
.map__node--current .map__circle { fill: #fce7f3; animation: pulse 1s ease-in-out infinite; }
.map__node--locked { cursor: default; }
.map__node--locked .map__circle { fill: #e5e7eb; stroke: #9ca3af; }
.map__num { font-size: 40px; font-weight: 800; text-anchor: middle; fill: var(--violet); }
.map__stars { font-size: 30px; text-anchor: middle; fill: #facc15; }
```

- [ ] **Step 4: Тесты, типы, сборка**

Run: `npm test && npm run build`
Expected: все тесты PASS, сборка без ошибок.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(ui): карта уровней, связка экранов и стили"
```

---

### Task 15: Ручная проверка в браузере

**Files:**
- Create: `.claude/launch.json`

- [ ] **Step 1: Создать `.claude/launch.json`**

```json
{
  "version": "0.0.1",
  "configurations": [
    {
      "name": "pony-abc",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "dev", "--", "--port", "5180", "--strictPort"],
      "port": 5180
    }
  ]
}
```

- [ ] **Step 2: Запустить dev-сервер и пройти чек-лист**

Запуск: preview-сервер `pony-abc` (или `npm run dev -- --port 5180`), открыть `http://localhost:5180`.

Чек-лист (каждый пункт — скриншот или чтение страницы):
1. Карта: 7 кружков на радужной тропинке, первый пульсирует, остальные с замочком, над первым стоит пони.
2. Клик по кружку 1 → экран уровня, звучит «Построй дорожку до замка!».
3. Стрелка ⬅ на старте → кнопка трясётся, звук «бум», дорожка не меняется.
4. ➡ ×3 → три облачка, лента показывает ➡ ➡ ➡; ещё одна ➡ → тряска (дорожка завершена).
5. ▶ → пони идёт по клеткам, в ленте подсвечивается текущая стрелка; в конце 3 звезды и «Ура! Молодец!».
6. «Карта» → уровень 1 со звёздами, уровень 2 открыт и пульсирует.
7. Уровень 4: ➡ ➡ ➡ ▶ → голос «Мы не взяли букву А…», пони возвращается на старт, дорожка остаётся.
8. Уровень 4: 💡 с пустой дорожкой → пунктир на соседней клетке.
9. Уровень 4: клик по полянке «А» → «А — арбуз».
10. Перезагрузить страницу → звёзды и открытые уровни сохранились.
11. В консоли браузера нет ошибок.

- [ ] **Step 3: Исправить найденное и закоммитить**

```bash
git add -A
git commit -m "chore: конфиг запуска и правки по ручной проверке"
```
