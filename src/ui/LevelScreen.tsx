import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Cell, Dir, Item, Level } from '../core/types';
import { isComplete, pathCells } from '../core/path';
import { collected, run } from '../core/run';
import { checkLevel, hasArch } from '../core/tasks';
import { hint, solve, type Hint } from '../core/solver';
import { fewestCards, hintCards, walkLength } from '../core/steps';
import { fixStars, starsFor } from '../core/stars';
import { key, move } from '../core/grid';
import { locate, usesRepeat } from '../core/program';
import { fewestGiftCards, giftCost, hintGift } from '../core/gift';
import { GiftBoxStrip } from './GiftBoxStrip';
import { validLength, wrongArrow } from '../core/fix';
import { edit, editorDirs, initEditor, type EditAction, type EditorState } from '../core/editor';
import type { PonyMood } from '../theme/pony/Pony';
import { PET_PALETTE } from '../theme/pony/palette';
import { walkingStage } from '../theme/pony/PetSprite';
import { applesFrom, stageOf, type Pet } from '../pet/pet';
import { Board, type PonyLook } from './Board';
import { Controls, buttonOf } from './Controls';
import { impactOf, showsImpact, type Impact } from './fx/impact';
import { badgeTarget, blame, mergesInto, targetKey, type Target } from './fx/cues';
import { boxCenter, cellCenter, type Point } from './fx/geometry';
import { FlyLayer, type Flight } from './fx/FlyLayer';
import { useFlash } from './fx/useFlash';
import { Confetti } from './fx/Confetti';
import { ProgramStrip } from './ProgramStrip';
import { CardBasket } from './CardBasket';
import { followTaken } from '../core/deck';
import { ResultOverlay } from './ResultOverlay';
import { TaskBadge } from './TaskBadge';
import { MapIcon } from './icons';
import { DistrictEffects } from '../theme/pony/DistrictEffects';
import { backgroundCss, isDarkDistrict } from '../theme/pony/backgrounds';
import { failText, taskText, type FailOutcome } from '../content/parentText';

const STEP_MS = 500;
/** Полёт подобранного предмета в клеточку значка; пони ждёт на клетке, пока он летит. */
const FLY_MS = 450;
/** Буквы слога съезжаются в плашку, и она летит на значок (§4.5). */
const MERGE_MS = 900;
/** Сколько пони грустит после неудачи, прежде чем дорожку снова можно править. */
const SAD_MS = 1500;
/** Сколько пони прыгает под салютом, прежде чем показать звёзды. */
const WIN_MS = 1200;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** won — салют и прыжки пони, done — карточка со звёздами. */
type Phase = 'build' | 'running' | 'won' | 'done';

interface Props {
  level: Level;
  hasNext: boolean;
  /** Строка-подсказка для взрослых (настройка родителя). */
  parentHints: boolean;
  /** Питомец и опыт до уровня: по полю ходит он (§7). */
  pet: Pet;
  xp: number;
  /** Успех: звёзды и яблочки для корзинки. */
  onComplete(stars: number, apples: number): void;
  onNext(): void;
  onReplay(): void;
  onMap(): void;
  onHome(): void;
}

export function LevelScreen({ level, hasNext, parentHints, pet, xp, onComplete, onNext, onReplay, onMap, onHome }: Props) {
  /** Питомец на старте уровня. После победы App присылает новый, но на поле пони не меняется до карточки. */
  const [before] = useState(() => ({ pet, xp }));
  const look: PonyLook = { hero: before.pet.hero, colors: PET_PALETTE[before.pet.color], stage: walkingStage(stageOf(before.xp)) };
  const [editor, setEditor] = useState<EditorState>(() => initEditor(level));
  /** «Корзинка карточек»: какие места корзинки заняты картами ленты — пропадает именно нажатая карточка. */
  const [taken, setTaken] = useState<number[]>([]);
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
  const [goPulse, setGoPulse] = useState(false);
  /** «Шагомер» (§4.10): 💡 — мигает стрелка следующей карточки, после её нажатия — бусина числа. */
  const [arrowPulse, setArrowPulse] = useState<Dir | null>(null);
  const [countPulse, setCountPulse] = useState<number | null>(null);
  /** «Волшебная коробка» (§4.11): 💡 — мигает кнопка 🎁. */
  const [giftPulse, setGiftPulse] = useState(false);
  /** Удар — вместо звука «бум»: трясётся кнопка, у края дорожки вспыхивает звёздочка (§3.2). */
  const [shake, shakeButton] = useFlash<string>(400);
  const [impact, flashImpact] = useFlash<Impact>(450);
  /** Исходы прогона без голоса (§3.3): облачко у тупика, тряска ворот, мигающая клеточка значка. */
  const [puff, flashPuff] = useFlash<Cell>(900);
  const [gateShake, flashGate] = useFlash<true>(400);
  const [blamed, flashBlame] = useFlash<Target>(SAD_MS);
  const [flights, setFlights] = useState<Flight[]>([]);
  const flightId = useRef(0);
  const fieldRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  /** Почему не засчитано — строка для взрослого; до следующей правки дорожки. */
  const [failed, setFailed] = useState<FailOutcome | null>(null);
  const [stars, setStars] = useState(0);
  const alive = useRef(true);

  /** Кратчайшее решение — в клетках, а на «шагомере» — в карточках (§4.10). */
  const shortest = useMemo(
    () =>
      (level.stepCounts ? fewestCards(level) : level.box ? fewestGiftCards(level) : solve(level)?.length) ??
      Number.POSITIVE_INFINITY,
    [level],
  );
  /** Строка задания для взрослого: с колодой в ней работает солвер — считаем один раз. */
  const levelText = useMemo(() => taskText(level), [level]);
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
    };
  }, [level]);

  function clearHint() {
    setHintCell(null);
    setHintArrow(null);
    setUndoPulse(false);
    setRepeatPulse(false);
    setGoPulse(false);
    setArrowPulse(null);
    setCountPulse(null);
    setGiftPulse(false);
  }

  /** Число подсказанной карточки «шагомера»: замигает на панели, когда ребёнок нажмёт её стрелку. */
  const hintedCount = useRef<number | null>(null);

  /** pressed — место нажатой карточки корзинки (§4.8). */
  function apply(action: EditAction, pressed: number | null = null) {
    if (phase !== 'build') return;
    const r = edit(level, editor, action);
    // «Шагомер»: нажата подсказанная стрелка — на панели чисел мигает нужная бусина, клетка остаётся подсвеченной.
    const keep = !r.bump && action.type === 'dir' && arrowPulse === action.dir ? { n: hintedCount.current, cell: hintCell } : null;
    clearHint();
    if (keep && keep.n !== null) {
      setCountPulse(keep.n);
      setHintCell(keep.cell);
    }
    setFailed(null);
    setEditor(r.state);
    if (level.deck) setTaken((t) => followTaken(t, level.deck!, r.state.blocks, r.bump ? null : pressed));
    if (r.bump) {
      // Тап по стрелке ленты за обрывом — не удар: звёздочки на конце дорожки не нужно.
      // Коробка (§4.11): стрелка в коробку и полная лента — без удара на поле, трясётся кнопка.
      if (showsImpact(level, editor, action)) flashImpact(impactOf(level, editor, action));
      const button = buttonOf(action);
      if (button) shakeButton(button);
    }
  }

  /** 💡 «волшебной коробки» (§4.11): 💡 сама выбирает нужную ленту — мигающая кнопка срабатывает с первого нажатия. */
  function showGiftHint() {
    const h = hintGift(level, editor);
    if (h.kind === 'done') {
      setGoPulse(true);
      return;
    }
    if (h.where !== editor.target) setEditor({ ...editor, target: h.where });
    const end = cells[cells.length - 1];
    if (h.kind === 'undo') {
      setUndoPulse(true);
      // Первая клетка последней карточки ленты, если она на поле.
      const last = editor.blocks.length - 1;
      if (h.where === 'main' && last >= 0) {
        const from = editor.blocks.slice(0, last).reduce((n, b) => n + (b.kind === 'gift' ? editor.box.length : 1), 0);
        setHintCell(from + 1 < cells.length ? cells[from + 1] : null);
      }
      return;
    }
    if (h.card === 'gift') {
      setGiftPulse(true);
      if (editor.box[0]) setHintCell(move(end, editor.box[0]));
    } else {
      setArrowPulse(h.card);
      if (h.where === 'main') setHintCell(move(end, h.card));
    }
  }

  function showHint() {
    if (phase !== 'build') return;
    clearHint();
    if (level.box) {
      showGiftHint();
      return;
    }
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
    // С колодой подсказка учитывает выложенные блоки ленты: какие карточки уже потрачены (§4.8).
    // «Шагомер» (§4.10): подсказка — следующая карточка целиком.
    const h: Hint = level.stepCounts ? hintCards(level, editor.blocks) : hint(level, validDirs, level.deck ? editor.blocks : undefined);
    // «Шагомер»: открытая панель с другой стрелкой (или тупик) — 💡 сама закрывает панель,
    // чтобы мигающая стрелка или ⟲ срабатывали с первого нажатия.
    if (level.stepCounts && editor.pending && !(h.kind === 'card' && h.dir === editor.pending)) {
      setEditor({ ...editor, pending: null });
    }
    if (h.kind === 'card') {
      setHintCell(move(cells[cells.length - 1], h.dir));
      if (editor.pending === h.dir) setCountPulse(h.n);
      else {
        hintedCount.current = h.n;
        setArrowPulse(h.dir);
      }
    } else if (h.kind === 'step') {
      setHintCell(move(cells[cells.length - 1], h.dir));
    } else if (h.kind === 'repeat') {
      // Колода с 🔁: этот шаг кладётся рамкой — мигает карточка 🔁, клетка шага подсвечена (§4.8).
      setHintCell(move(cells[cells.length - 1], h.dir));
      setRepeatPulse(true);
    } else if (h.kind === 'undo') {
      // Подсвечиваем первую клетку, которую надо убрать, и мигаем кнопкой «Назад».
      setHintCell(h.remove > 0 ? h.cell : null);
      setUndoPulse(true);
    } else {
      // Дорожка уже правильная — мигает ▶.
      setGoPulse(true);
    }
  }

  /** Откуда и куда летит предмет: с его клетки поля в клеточку значка (лишний — в конец значка). */
  function flightOf(item: Item, before: readonly Item[]): Flight | null {
    const board = fieldRef.current?.querySelector('.board')?.getBoundingClientRect();
    const badge = badgeRef.current?.getBoundingClientRect();
    if (!board || !badge) return null;
    const from = cellCenter(board, level.cols, level.rows, item.at);
    const merge = mergesInto(level.task, before, item);
    const target = badgeTarget(level.task, before, item);
    const slot = merge
      ? badgeRef.current?.querySelector('.task__plate')
      : target && badgeRef.current?.querySelector(`[data-target="${targetKey(target)}"]`);
    // Предмет, ненужный заданию, искрится на месте; лишний летит в конец значка, где появится красная клеточка.
    const to: Point = slot
      ? boxCenter(slot.getBoundingClientRect())
      : target
        ? { x: badge.left + badge.width, y: badge.top + badge.height / 2 }
        : from;
    return { id: ++flightId.current, item, from, to, merge };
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
    // ▶ при открытой панели чисел отменяет выбранную стрелку (§4.10).
    if (editor.pending) setEditor({ ...editor, pending: null });
    setFailed(null);
    setPhase('running');
    setMood('idle');
    // «Шагомер» (§4.10): лишние шаги видны на прогоне — герой идёт, пока может, в том числе мимо замка.
    // «Волшебная коробка» (§4.11): так же — 🎁 может увести в стену или мимо замка.
    const overshoot = !!(level.stepCounts || level.box);
    const walk = overshoot ? walkLength(level, dirs) : valid;
    const walked = dirs.slice(0, walk);
    const events = run(level, walked);
    const taken: Item[] = [];
    for (const e of events) {
      if (!alive.current) return;
      if (e.type === 'step') {
        setPonyAt(e.at);
        setActiveStep(e.index);
        await wait(STEP_MS);
      } else if (e.type === 'pickup') {
        // Предмет исчезает с поля и летит со звёздочками в клеточку значка; клеточка «пружинит», когда он долетел.
        const flight = flightOf(e.item, taken);
        taken.push(e.item);
        setPicked((p) => new Set(p).add(key(e.item.at)));
        if (flight) setFlights((f) => [...f, flight]);
        await wait(flight?.merge ? MERGE_MS : FLY_MS);
        if (!alive.current) return;
        if (flight) setFlights((f) => f.filter((x) => x.id !== flight.id));
        setGot((g) => [...g, e.item]);
      }
    }
    if (!alive.current) return;

    if (overshoot) {
      const path = pathCells(level, walked);
      const end = path[path.length - 1];
      // Шаг замка в дорожке; замок не последней клеткой (или за ним ещё шаги в край) — прошли мимо замка.
      const atCastle = path.findIndex((c) => c.x === level.castle.x && c.y === level.castle.y);
      const passed = atCastle >= 0 && atCastle < dirs.length ? atCastle : -1;
      const over = walk < dirs.length;
      if (over || passed >= 0) {
        // Карточка с перебором: герой упёрся (удар, как у сломанной стрелки) или ушёл мимо замка (облачко).
        // После прогона мигает эта карточка ленты.
        setMood('sad');
        if (level.box) setFailed({ kind: passed >= 0 ? 'giftPast' : 'giftBlocked' });
        else setFailed({ kind: passed >= 0 ? 'pastCastle' : 'overstep' });
        if (over) {
          setPonyBump((n) => n + 1);
          flashImpact({ cell: end, dir: dirs[walk] });
        } else flashPuff(end);
        await wait(SAD_MS);
        if (!alive.current) return;
        resetRun();
        // Шаг, на котором ошибка: упёрлись — первый непройденный; мимо замка — первый шаг после замка.
        setHintArrow(passed >= 0 ? passed : walk);
        return;
      }
    }

    const last = events[events.length - 1];
    if (last.type === 'deadEnd') {
      // Сломанная стрелка «почини дорожку»: пони упирается в дерево или край — вздрагивает, вспыхивает звёздочка.
      // Обычный тупик: над концом дорожки — облачко «пуф».
      const broken = valid < dirs.length;
      const end = cells[cells.length - 1];
      setMood('sad');
      setFailed({ kind: broken ? 'brokenArrow' : 'deadEnd' });
      if (broken) {
        setPonyBump((n) => n + 1);
        flashImpact({ cell: end, dir: dirs[valid] });
      } else {
        flashPuff(end);
      }
      await wait(SAD_MS);
      if (!alive.current) return;
      resetRun();
      // После прогона сломанная стрелка мигает в ленте.
      if (broken) setHintArrow(valid);
      return;
    }

    const items = collected(events);
    const verdict = checkLevel(level, items);
    if (!verdict.ok) {
      setMood('sad');
      setFailed(verdict.reason);
      flashBlame(blame(level.task, items, verdict.reason));
      if (verdict.reason.kind === 'locked' || verdict.reason.kind === 'arch') flashGate(true);
      await wait(SAD_MS);
      if (alive.current) resetRun();
      return;
    }

    // «Шагомер»: звёзды за число карточек ленты (§4.10).
    const earned = level.preset
      ? fixStars(editor.edits)
      : level.stepCounts
        ? starsFor(editor.blocks.length, shortest)
        : level.box
          ? starsFor(giftCost(editor.blocks, editor.box), shortest)
        : starsFor(validDirs.length, shortest, level.allowRepeat ? { usedRepeat: usesRepeat(editor.blocks) } : undefined);
    setMood('win');
    setStars(earned);
    setPhase('won');
    onComplete(earned, applesFrom(level.task, items));
    await wait(WIN_MS);
    if (alive.current) setPhase('done');
  }

  /** «Волшебная коробка»: лента и коробка обе свободны — их выбирают нажатием (уровни 5–7). */
  const bothFree = !!level.box && !level.box.fixed && !level.box.main;
  /** Стрелка коробки для шага step дорожки, если шаг — внутри карточки 🎁. */
  function giftSlot(step: number | null): number | null {
    if (!level.box || step === null) return null;
    const at = locate(editor.blocks, step, editor.box);
    return at && editor.blocks[at.block].kind === 'gift' ? at.inner : null;
  }

  return (
    <div className={isDarkDistrict(level.district) ? 'level level--dark' : 'level'} style={{ background: backgroundCss(level.district) }}>
      <DistrictEffects district={level.district} />
      <header className="level__top">
        <button className="btn btn--round" onClick={onMap} aria-label="Карта">
          <MapIcon />
        </button>
        <div ref={badgeRef}>
          <TaskBadge
            task={level.task}
            locked={!!level.locked}
            got={got}
            blame={blamed?.value ?? null}
            merged={phase === 'won' || phase === 'done'}
            district={level.district}
            arch={hasArch(level.items)}
          />
        </div>
      </header>
      {parentHints && (
        <p className="level__hint" role="note" aria-live="polite">
          {phase === 'won' || phase === 'done' ? '' : failed ? failText(failed) : levelText}
        </p>
      )}
      <div ref={fieldRef} className="level__field" style={{ '--cols': level.cols, '--rows': level.rows } as CSSProperties}>
        <Board
          level={level}
          cells={cells}
          ponyAt={ponyAt}
          picked={picked}
          hintCell={hintCell}
          mood={mood}
          look={look}
          bumpId={ponyBump}
          impact={impact}
          puff={puff}
          gateShake={gateShake}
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
        pending={editor.pending}
        box={editor.box}
        chosen={bothFree && editor.target === 'main'}
        onChoose={bothFree && phase === 'build' ? () => apply({ type: 'target', where: 'main' }) : undefined}
      />
      {level.box && (
        <GiftBoxStrip
          box={editor.box}
          size={level.box.size}
          locked={!!level.box.fixed}
          chosen={editor.target === 'box'}
          selectable={bothFree}
          active={giftSlot(activeStep)}
          hinted={giftSlot(hintArrow)}
          disabled={phase !== 'build'}
          onSelect={() => apply({ type: 'target', where: 'box' })}
        />
      )}
      <Controls
        disabled={phase !== 'build'}
        arrowsDisabled={
          level.box
            ? editor.target === 'box'
              ? !!level.box.fixed || editor.box.length >= level.box.size
              : !!level.box.main || isComplete(level, validDirs)
            : editor.selected === null && isComplete(level, validDirs)
        }
        shakeKey={shake?.value ?? null}
        shakeId={shake?.n ?? 0}
        undoPulse={undoPulse}
        goPulse={goPulse}
        repeatAllowed={!!level.allowRepeat || !!level.deck?.includes('repeat')}
        repeatOpen={editor.open}
        repeatPulse={repeatPulse}
        onDir={(dir) => apply({ type: 'dir', dir })}
        onUndo={() => apply({ type: 'undo' })}
        onClear={() => apply({ type: 'clear' })}
        onHint={showHint}
        onGo={() => void go()}
        onRepeat={() => apply({ type: 'repeat' })}
        onTimes={(times) => apply({ type: 'times', times })}
        steps={
          level.stepCounts
            ? { open: editor.pending !== null, pulse: countPulse, onCount: (n) => apply({ type: 'count', n }) }
            : undefined
        }
        arrowPulse={arrowPulse}
        gift={
          level.box
            ? {
                pulse: giftPulse,
                disabled: !!level.box.main || valid < dirs.length || isComplete(level, validDirs),
                onGift: () => apply({ type: 'gift' }),
              }
            : undefined
        }
        basket={
          level.deck && (
            <CardBasket
              deck={level.deck}
              blocks={editor.blocks}
              taken={taken}
              pulse={repeatPulse ? 'repeat' : null}
              disabled={phase !== 'build' || isComplete(level, validDirs)}
              shakeKey={shake?.value ?? null}
              shakeId={shake?.n ?? 0}
              onCard={(card, index) => apply(card === 'repeat' ? { type: 'repeat' } : { type: 'dir', dir: card }, index)}
            />
          )
        }
      />
      <FlyLayer flights={flights} />
      {(phase === 'won' || phase === 'done') && <Confetti />}
      {phase === 'done' && (
        <ResultOverlay
          stars={stars}
          hasNext={hasNext}
          before={before}
          after={{ pet, xp }}
          onNext={onNext}
          onReplay={onReplay}
          onMap={onMap}
          onHome={onHome}
        />
      )}
    </div>
  );
}
