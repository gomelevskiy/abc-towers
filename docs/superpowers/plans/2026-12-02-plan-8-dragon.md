# «Радужная тропинка». План 8: дракончик — второй герой

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Ребёнок может играть дракончиком вместо единорога: выбор героя на экране яйца, смена в родительском меню, все экраны рисуют выбранного героя. Механика (этапы, энергия, корзинка, мини-игры) общая.

**Architecture:** `Pet.hero: 'pony' | 'dragon'` в `src/pet/pet.ts`, сохранение версии 4 с миграцией v3→v4. Рисунок — `src/theme/pony/Dragon.tsx` (inline SVG по референсу `docs/art/dragon-ref.jpg`) рядом с `Pony.tsx`; общие части мордочки (глаза, бровки, рот) и «живая» обводка экспортируются из `Pony.tsx`. Единая точка выбора — `HeroSprite` (`src/theme/pony/Hero.tsx`): её используют `PetSprite` (а через него `PetFigure`, `Morph`, шкала роста) и `Board`. Анимации — общие CSS-классы `.pony*`, для дракончика добавлен корневой `.hero--dragon` с парой своих правил.

**Tech Stack:** React 19, Vite, TypeScript, Vitest. Без новых зависимостей.

Спецификация: `docs/superpowers/specs/2026-11-18-pony-abc-design.md` (§7.2, §8, §9). Команды — из `~/Downloads/pony-abc-dragon` (git worktree, `cd /Users/agomelevskiy/Downloads/pony-abc-dragon && …`). Ветка `feat/dragon` от `main` (f77bd06); начальное состояние — 887 тестов зелёные. (Номер 7 занят другой веткой.)

## Решения

- Герой хранится в `pet.hero`, а не в `settings`: это внешний вид питомца, выбирается вместе с яйцом и сбрасывается вместе с ним. Испорченный `hero` → `'pony'` без сброса питомца.
- Смена героя — действие редьюсера `{ type: 'hero', hero }`: меняет только `hero`.
- Выбор на старте — два шага на одном экране (`EggScreen`): герой → яйца; стрелка ← назад к героям. Подписи (`aria-label`) — для взрослых и скринридера.
- Яйцо дракончика чешуйчатое (`Egg` с `hero`): полукруглые чешуйки цвета гривы вместо зигзага.
- Классы анимаций общие с пони (`.pony`, `.pony--<mood>`, `.pony__tail`, `__wing`, `__head`, `__ear`, `__eyes`, `__torso`, `__shadow`, `__glow`, `__sparkle`, `__yawn`, `__chew`, `__tear`), поэтому прыжки, сон, жевание, «нет», моргание работают без новых ключевых кадров. Свои правила только для грусти (крылья и хвост опущены).
- Мордочка дракончика — те же функции, что у пони (`brows`, `OpenEye`, `ClosedEyes`, `Mouth`), сдвинутые `transform` под его голову.
- Проверка рисунка — рендер `renderToStaticMarkup` → HTML → PNG через headless Chrome (скрипт вне репозитория), сравнение с референсом по всем этапам, настроениям и 6 цветам.

---

## Задача 1: герой питомца и сохранение v4

**Файлы:** `src/pet/pet.ts`, `pet.test.ts`, `src/storage/save.ts`, `save.test.ts`, `src/ui/App.tsx`

- [x] **Тесты:** `HEROES` = pony, dragon; `newPet(color, hero)` ставит героя; `petReducer(..., { type: 'hero' })` меняет только героя (цвет, сердечки, яблочки те же); `complete`/`feed` героя не трогают. Сохранение: `emptySave().version === 4`; round-trip с драконом; v3 → v4 c `hero: 'pony'`; v1, v2 → v4; v3 без питомца → `pet: null`; испорченный `hero` (`'cat'`, `5`, нет поля) → `'pony'`, питомец не сбрасывается.
- [x] **Код:** `HEROES`, `type Hero`, `Pet.hero`, `newPet(color, hero = 'pony')`, действие `hero`; `SaveData.version: 4`, `migrate` case 3, `sanitizePet` с героем.
- [x] `npx vitest run src/pet src/storage` → зелёные; коммит.

## Задача 2: рисунок дракончика

**Файлы:** `src/theme/pony/Dragon.tsx`, `src/theme/pony/Pony.tsx` (экспорт общих частей), `src/theme/pony/Hero.tsx`, `src/theme/pony/dragonColors.ts` + тест, `src/styles.css`

- [x] **Тесты:** `dragonColors` для всех 6 цветов палитры: цвета — hex, чешуя шести цветов различима, рожки и брюшко отличаются от чешуи по оттенку/светлоте (порог), контур темнее чешуи.
- [x] **Код:** `Dragon({ size, colors, mood, stage })` — те же пропсы, что у `Pony`; этапы foal/horn/wings/super; 8 настроений; `HeroSprite({ hero, ... })`.
- [x] Рендер PNG: 4 этапа × 8 настроений × 6 цветов, сравнить с референсом, поправить пропорции.
- [x] Коммит.

## Задача 3: одна точка выбора героя во всех экранах

**Файлы:** `src/theme/pony/PetSprite.tsx`, `Egg.tsx`, `src/ui/PetFigure.tsx`, `Board.tsx`, `LevelScreen.tsx`, `MapScreen.tsx`, `HomeScreen.tsx`, `SleepyScreen.tsx`, `NightScreen.tsx`, `PetMeters.tsx`, `ResultOverlay.tsx`, `fx/Morph.tsx`, `minigames/GameShell.tsx`

- [x] `PetSprite`/`PetFigure`/`Morph`/`GrowthBar` получают обязательный `hero`; `Board` рисует `HeroSprite` по `look.hero`. `tsc` находит все места.
- [x] `npx tsc -b --noEmit`, `npx vitest run`; коммит.

## Задача 4: выбор героя на экране яйца и переключатель в меню

**Файлы:** `src/ui/EggScreen.tsx`, `src/ui/eggPick.ts` + тест (шаги экрана: герой → яйцо → выбрано, назад), `src/ui/ParentMenu.tsx`, `src/ui/App.tsx`, `src/styles.css`

- [x] `EggScreen`: шаг «герой» (две кнопки 260 px с картинками), шаг «яйцо» (яйца героя, ← назад); `onChoose(color, hero)`.
- [x] `ParentMenu`: строка «Герой» с двумя кнопками-переключателями (как таймер), только когда питомец есть; `App` → `petReducer(pet, { type: 'hero' })`.
- [x] `npx tsc -b --noEmit`, `npx vitest run`; коммит.

## Задача 5: документы

- [x] `docs/backlog.md`: «Сделано в плане 8» и отложенное. Коммит.
- [ ] Проверка в браузере — за пользователем.
