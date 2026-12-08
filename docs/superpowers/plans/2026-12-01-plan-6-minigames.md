# «Радужная тропинка». План 6: мини-игры в домике

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** В домике кнопка-коробка с игрушками ведёт к четырём мини-играм: мемори, тени, «что лишнее», пазл из замка района. Без сердечек, опыта, звёзд и сохранения; победа — конфетти и радостная пони, затем следующий раунд или выход.

**Architecture:** Чистая логика — в `src/minigames/` (без React): `rng.ts` (зерно, перемешивание), `categories.ts`, `memory.ts`, `shadows.ts`, `oddOne.ts`, `puzzle.ts`. Генераторы принимают `rand: () => number`, в тестах — `mulberry32(seed)`, проверки свойств идут по сотне зёрен. UI — в `src/ui/minigames/`: `GamesScreen` (выбор), `GameShell` (верх, строка для взрослого, победа), четыре игры. Экраны `games` и `game` — в корне `App`, переходы через `navigate` (таймер сессии работает).

**Tech Stack:** React 19, Vite, TypeScript, Vitest. Без новых зависимостей.

Спецификация: `docs/superpowers/specs/2026-11-18-pony-abc-design.md` (§7.1). Команды — из `~/Downloads/pony-abc` (`cd /Users/agomelevskiy/Downloads/pony-abc && …`). Ветка `feat/minigames` от `main`; начальное состояние — 848 тестов зелёные.

## Решения

- Сохранение не трогаем (версия 3). Номер раунда живёт в состоянии экрана игры, при выходе теряется.
- Категории «что лишнее» — только с ≥ 4 картинками: животные, еда, вещи. Небо (3) и мама не идут.
- Мемори «буква — картинка»: пара = буква азбуки + её картинка (`ALPHABET`); 6 случайных букв.
- Перемешивание мемори: пар, стоящих рядом по стороне, не больше половины (`adjacentPairs ≤ ⌊пары/2⌋`).
- Пазл: лоток — перестановка, не равная тождественной. Кусочек рисуется `background-size: cols×100% rows×100%` и `background-position` в процентах; поле в пропорциях картинки 1312×816, искажений нет.
- Пазл — исключение из правила «только нажатия»: перетаскивание указателем (pointer capture, `elementFromPoint` по `data-cell`) плюс нажатие «кусочек → клетка».
- Ошибка — `.shake` на кусочке/карточке/картинке; верного ответа ребёнку не подсвечиваем. Подсветка выбранного кусочка пазла — это его собственный выбор, не подсказка.
- Победа: `Confetti`, `PetFigure` с `mood="win"`, кнопки ▶ и коробка.

---

## Задача 1: rng и категории

**Файлы:** `src/minigames/rng.ts`, `rng.test.ts`, `categories.ts`, `categories.test.ts`

- [ ] **Тесты:** `mulberry32` детерминирован и в [0, 1); `shuffle` — перестановка, не меняет вход; `sample(arr, n)` — n разных. Категории: в каждой ≥ 4, картинки не повторяются между категориями, `categoryOf` находит каждую; `SHADOW_PICTURES` — все картинки без мамы.
- [ ] **Код:** `type Rand`, `mulberry32`, `shuffle`, `sample`, `pick`; `CATEGORIES` с `notLabel` («не животное»…), `USABLE_CATEGORIES`.
- [ ] `npx vitest run src/minigames` → зелёные; коммит.

## Задача 2: мемори

**Файлы:** `src/minigames/memory.ts`, `memory.test.ts`

- [ ] **Тесты:** раунды 2×3/3×4/3×4-буквы; в колоде каждая пара ровно дважды; в режиме букв у пары одна буква и одна картинка той же буквы; по 200 зёрнам соседних пар ≤ половины; `flip`: открыть две одинаковые → `match`, разные → `miss` и третья не открывается до `hideMiss`; повторное нажатие открытой — `ignored`; `memoryDone`.
- [ ] **Код:** `MEMORY_ROUNDS`, `memoryRoundOf(n)`, `memoryDeck(round, rand)`, `adjacentPairs`, `flip`, `hideMiss`, `memoryDone`, `memoryHint(round)`.
- [ ] Тесты → коммит.

## Задача 3: тени и «что лишнее»

**Файлы:** `src/minigames/shadows.ts`, `shadows.test.ts`, `oddOne.ts`, `oddOne.test.ts`

- [ ] **Тесты (тени):** 6 заданий, 3 варианта в первых трёх, 4 дальше; цель среди вариантов; варианты без повторов; цели раунда разные; варианты соседних заданий не пересекаются (по 200 зёрнам).
- [ ] **Тесты (лишнее):** 6 заданий; в каждом 4 разные картинки, ровно одна не из основной категории и это `odd`; основная категория у трёх; подсказка содержит `notLabel`.
- [ ] **Код:** `shadowRound(rand)`, `oddRound(rand)`, `oddHint(task)`.
- [ ] Тесты → коммит.

## Задача 4: пазл

**Файлы:** `src/minigames/puzzle.ts`, `puzzle.test.ts`

- [ ] **Тесты:** размеры 2×2 → 3×2 → 3×3 → 3×3; `trayOrder` — перестановка и никогда не тождественная (по 200 зёрнам, n = 4, 6, 9); `pieceStyle` — проценты углов и середины; `place` верной клетки ставит, неверной — нет; повторная постановка — нет; `puzzleDone`; `castleOrder(start)` по кругу 1…6.
- [ ] **Код:** `PUZZLE_SIZES`, `puzzleSizeOf(n)`, `trayOrder`, `pieceStyle`, `place`, `puzzleDone`, `castleOf(start, round)`.
- [ ] Тесты → коммит.

## Задача 5: UI — вход, выбор, оболочка, четыре игры

**Файлы:** `src/ui/icons.tsx` (`ToyBoxIcon`), `src/ui/HomeScreen.tsx` (`onGames`), `src/ui/App.tsx` (экраны `games`, `game`), `src/ui/minigames/*.tsx`, `src/styles.css` (`.mg*`).

- [ ] Коробка в ряду еды домика (140 px), экран выбора: 4 карточки 240×240 с картинками-иллюстрациями, 🏠 назад.
- [ ] `GameShell`: кнопка-коробка назад, строка `.level__hint` при `parentHints`, пони питомца в углу, победа (конфетти, `mood="win"`, ▶ и коробка).
- [ ] Четыре игры по §7.1; `prefers-reduced-motion` — без переворотов и полётов, только затухание.
- [ ] `npx tsc --noEmit -p .`, `npx vitest run`; коммит.

## Задача 6: проверка в браузере и документы

- [ ] `npx vite --port 5189 --strictPort` в фоне, окно 1280×800, сохранение `pony-abc/save` с питомцем; пройти раунд каждой игры, скриншоты `mg-*.jpg`.
- [ ] `docs/backlog.md`: «Сделано в плане 6» и отложенное. Коммит.
