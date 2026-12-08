# «Радужная тропинка». План 5: родительское меню

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Родительское меню за значком-шестерёнкой (удержание 3 с с кольцевым индикатором): «Открыть все уровни», «Подсказки для взрослых», таймер сессии (выкл / 10 / 15 / 20 мин), «Сбросить прогресс» с подтверждением. По окончании таймера — экран «спокойной ночи», выйти из него можно только через ту же шестерёнку.

**Architecture:** Сохранение переходит на версию 3 (`settings`), миграция v1→v3 и v2→v3 без потери звёзд и питомца. Чистая логика — в `src/parent/`: `hold.ts` (контроллер удержания), `timer.ts` (`sessionExpired(startedAt, timerMin, now)`), под тестами с поддельным временем. Компоненты только рисуют: `GearButton` (кольцо `stroke-dashoffset`), `ParentMenu`, `NightScreen`. Состояние (меню открыто, начало отсчёта таймера) живёт в корне `App` и в памяти, не в `localStorage`.

**Tech Stack:** React 19, Vite, TypeScript, Vitest. Без новых зависимостей.

Спецификация: `docs/superpowers/specs/2026-11-18-pony-abc-design.md` (§6, §8, §9). Команды — из `~/Downloads/pony-abc` (`cd /Users/agomelevskiy/Downloads/pony-abc && …`). Ветка `feat/plan-5` от `main`; начальное состояние — 837 тестов зелёные.

## Решения

- Таймер не трогает сохранение: `startedAt` — `useRef` в `App`. Отсчёт начинается при загрузке страницы (если `timerMin > 0`), при смене таймера в меню и при закрытии меню после «спокойной ночи».
- Проверка `sessionExpired` — только в `navigate(screen)` (любая смена экрана). Пока ребёнок на уровне, экран не меняется, значит, доиграть можно.
- «Открыть все уровни» — `isUnlocked` возвращает `true` при `settings.unlockAll`, звёзды не пишутся. Карта и так листается по районам.
- «Подсказки для взрослых» — `LevelScreen` получает `showHint`; при `false` строка `.level__hint` не рисуется.
- «Сбросить прогресс»: `levels: {}`, `pet: null`, `settings` остаются; меню закрывается, `App` показывает выбор яйца.
- Шестерёнка есть на карте и на экране «спокойной ночи». Простой клик ничего не делает; `pointerup/leave/cancel` сбрасывает удержание.
- Эмодзи нет: `GearIcon` — своя SVG. Единственный текст в игре — в меню для взрослых.

---

## Задача 1: сохранение версии 3

**Файлы:** `src/storage/save.ts`, `src/storage/save.test.ts`, `src/storage/progress.ts`, `src/storage/progress.test.ts`

- [ ] **Тесты** (`save.test.ts`, заменить ожидания `version: 2` → `3` и добавить):

```ts
const defaults = { timerMin: 0, unlockAll: false, parentHints: true };
it('migrates v2 and v1 to v3 keeping stars and pet', () => {
  expect(load(stored({ version: 2, levels: { a: 2 }, pet }))).toEqual({ version: 3, levels: { a: 2 }, pet, settings: defaults });
  expect(load(stored({ version: 1, levels: { a: 1 } }))).toEqual({ version: 3, levels: { a: 1 }, pet: null, settings: defaults });
});
it('round-trips settings', () => {
  const kv = memory();
  const s = { timerMin: 15, unlockAll: true, parentHints: false } as const;
  persist({ version: 3, levels: {}, pet, settings: s }, kv);
  expect(load(kv).settings).toEqual(s);
});
it('falls back to defaults field by field', () => {
  const r = load(stored({ version: 3, levels: { a: 3 }, pet, settings: { timerMin: 7, unlockAll: 'yes', parentHints: false } }));
  expect(r.settings).toEqual({ ...defaults, parentHints: false });
  expect(r.levels).toEqual({ a: 3 });
  expect(r.pet).toEqual(pet);
  expect(load(stored({ version: 3, levels: {}, pet, settings: 5 })).settings).toEqual(defaults);
});
```

В `progress.test.ts`: `isUnlocked` с `settings.unlockAll = true` открывает все индексы, `currentIndex` не меняется.

- [ ] **Код:** `Settings`, `TIMER_OPTIONS = [0, 10, 15, 20]`, `DEFAULT_SETTINGS`, `sanitizeSettings` (поштучно); `migrate`: `1 → {…, version: 2, pet: null}`, `2 → {…, version: 3}` цепочкой; `isUnlocked`: `save.settings.unlockAll || …`.
- [ ] `npx vitest run src/storage` → зелёные; `git commit`.

## Задача 2: чистая логика — удержание и таймер

**Файлы:** `src/parent/hold.ts`, `src/parent/hold.test.ts`, `src/parent/timer.ts`, `src/parent/timer.test.ts`

- [ ] **Тесты** (`vi.useFakeTimers()`):

```ts
it('fires only after the full hold', () => {
  const done = vi.fn();
  const h = createHold(3000, done);
  h.start(); vi.advanceTimersByTime(2999); expect(done).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1); expect(done).toHaveBeenCalledTimes(1);
});
it('cancel resets', () => { /* start, 2000, cancel, 5000 → не вызван; повторный start идёт с нуля */ });
it('start twice does not double fire', () => { /* … */ });

it('timer is off at 0', () => expect(sessionExpired(0, 0, 1e12)).toBe(false));
it('expires exactly at the limit', () => {
  expect(sessionExpired(1000, 10, 1000 + 10 * 60_000 - 1)).toBe(false);
  expect(sessionExpired(1000, 10, 1000 + 10 * 60_000)).toBe(true);
});
```

- [ ] **Код:** `createHold(ms, onDone) → { start, cancel }` на `setTimeout`; `sessionExpired(startedAt, timerMin, now)`.
- [ ] `npx vitest run src/parent` → зелёные; `git commit`.

## Задача 3: интерфейс — шестерёнка, меню, «спокойной ночи», App

**Файлы:** `src/ui/icons.tsx` (`GearIcon`), `src/ui/GearButton.tsx`, `src/ui/ParentMenu.tsx`, `src/ui/NightScreen.tsx`, `src/ui/App.tsx`, `src/ui/MapScreen.tsx`, `src/ui/LevelScreen.tsx`, `src/styles.css`

- [ ] `GearButton`: `<button>` с кольцом `<circle>` (`stroke-dasharray = длина окружности`, при удержании CSS-анимация `stroke-dashoffset` за 3 с), `onPointerDown → hold.start`, `onPointerUp/Leave/Cancel → hold.cancel`, `touch-action: none`, `onContextMenu` блокируется.
- [ ] `ParentMenu`: переключатели «Открыть все уровни», «Подсказки для взрослых», группа «Таймер сессии: Выкл / 10 / 15 / 20 мин», «Сбросить прогресс» → второй шаг «Точно сбросить? Да / Нет», «Закрыть».
- [ ] `NightScreen`: ночное небо, спящая пони, Zzz, шестерёнка; без текста.
- [ ] `App`: `menu`, `startedAt`, `navigate(screen)`; `MapScreen` получает `onParent`, `LevelScreen` — `showHint`.
- [ ] Вёрстка 1280×800 без прокрутки; `prefers-reduced-motion`: кольцо остаётся (это индикатор), остальное без прыжков.
- [ ] `npx vitest run && npx tsc --noEmit -p .`; `git commit`.

## Задача 4: документы и проверка

- [ ] Спека §8/§9: версия 3, `settings`, «Подсказки для взрослых», таймер в памяти.
- [ ] `docs/backlog.md`: «План 5» → «Сделано в плане 5»; пункт про переключатель подсказок закрыт.
- [ ] Проверка в браузере (`npx vite --port 5186 --strictPort`): удержание 3 с, меню, таймер 10 мин (через подмену `Date.now`), сброс.
- [ ] `git commit`.
