import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Cell, Dir, Level, Paint } from '../core/types';
import { isComplete, pathCells } from '../core/path';
import { key, move, sameCell } from '../core/grid';
import { validLength } from '../core/fix';
import { starsFor } from '../core/stars';
import { edit, editorDirs, initEditor, type EditAction, type EditorState } from '../core/editor';
import {
  editRules,
  fewestRules,
  hintMeadow,
  hintRules,
  initRules,
  isWater,
  rulesCost,
  runRules,
  shortestMeadow,
  simulate,
  slotsOf,
  slotValue,
  trailSides,
  type Blocked,
  type Frame,
  type RuleAction,
  type RuleEditor,
  type Slot,
} from '../core/meadow';
import type { PonyMood } from '../theme/pony/Pony';
import { PET_PALETTE } from '../theme/pony/palette';
import { walkingStage } from '../theme/pony/PetSprite';
import { stageOf, type Pet } from '../pet/pet';
import { Board, CELL, type PonyLook } from './Board';
import { Controls, buttonOf } from './Controls';
import { impactOf, showsImpact, type Impact } from './fx/impact';
import { useFlash } from './fx/useFlash';
import { Confetti } from './fx/Confetti';
import { ProgramStrip } from './ProgramStrip';
import { RuleStrip } from './RuleStrip';
import { ResultOverlay } from './ResultOverlay';
import { TaskBadge } from './TaskBadge';
import { MapIcon } from './icons';
import { DistrictEffects } from '../theme/pony/DistrictEffects';
import { backgroundCss, isDarkDistrict } from '../theme/pony/backgrounds';
import { Bridge, ButtonFlower, PaintTile, Pit, Stone } from '../theme/pony/Meadow';
import { PathTile } from '../theme/pony/PathTile';
import { failText, taskText, type FailOutcome } from '../content/parentText';

const STEP_MS = 500;
/** Правила: герой идёт сам и иногда долго (петля) — шаг чуть быстрее. */
const RULE_STEP_MS = 400;
const SAD_MS = 1500;
const WIN_MS = 1200;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

type Phase = 'build' | 'running' | 'won' | 'done';

interface Props {
  level: Level;
  hasNext: boolean;
  parentHints: boolean;
  pet: Pet;
  xp: number;
  onComplete(stars: number, apples: number): void;
  onNext(): void;
  onReplay(): void;
  onMap(): void;
  onHome(): void;
}

/** Что видно на поле: опущенные мосты, нажатые цветы, камни (утонувший в яме — засыпал её). */
interface View {
  open: Paint[];
  pressed: Cell[];
  stones: { at: Cell; sunk: boolean }[];
}

const initialView = (level: Level): View => ({
  open: [],
  pressed: [],
  stones: (level.meadow?.stones ?? []).map((at) => ({ at, sunk: false })),
});

/** Кадр прогона меняет вид поля: цветок опускает мост, толчок двигает камень (камни узнаются по месту). */
function applyFrame(view: View, f: Frame): View {
  let next = view;
  if (f.press) next = { ...next, open: [...next.open, f.press], pressed: [...next.pressed, f.at] };
  const push = f.push;
  if (push) {
    const i = next.stones.findIndex((s) => !s.sunk && sameCell(s.at, push.from));
    if (i >= 0) next = { ...next, stones: next.stones.map((s, j) => (j === i ? { at: push.to, sunk: push.fill } : s)) };
  }
  return next;
}

const BUMP_FAIL: Record<Blocked, FailOutcome> = {
  bridge: { kind: 'bridgeUp' },
  stone: { kind: 'stoneStuck' },
  pit: { kind: 'pitEmpty' },
  wall: { kind: 'deadEnd' },
};

/**
 * «Если-поляна» (§4.12): поле меняется на прогоне. Уровни 1–4 — обычная лента стрелок (редактор районов 1–12),
 * мосты, камни и ямы проверяются только на прогоне. Уровни 5–7 — лента правил: старт и стрелка на каждый цвет.
 */
export function MeadowScreen({ level, hasNext, parentHints, pet, xp, onComplete, onNext, onReplay, onMap, onHome }: Props) {
  const [before] = useState(() => ({ pet, xp }));
  const look: PonyLook = { hero: before.pet.hero, colors: PET_PALETTE[before.pet.color], stage: walkingStage(stageOf(before.xp)) };
  const meadow = level.meadow!;
  const rulesMode = !!meadow.paint?.length;
  const slots = useMemo(() => slotsOf(level), [level]);

  const [editor, setEditor] = useState<EditorState>(() => initEditor(level));
  const [rules, setRules] = useState<RuleEditor>(() => initRules());
  const [phase, setPhase] = useState<Phase>('build');
  const [ponyAt, setPonyAt] = useState<Cell>(level.start);
  const [view, setView] = useState<View>(() => initialView(level));
  /** Правила: след героя на прогоне (дорожка заранее не рисуется). */
  const [trail, setTrail] = useState<Cell[]>([]);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [activeSlot, setActiveSlot] = useState<Slot | null>(null);
  const [mood, setMood] = useState<PonyMood>('idle');
  const [hintCell, setHintCell] = useState<Cell | null>(null);
  /** Стрелка ленты (уровни 1–4) или слот правил, на которых ошибка, — мигают после прогона. */
  const [hintArrow, setHintArrow] = useState<number | null>(null);
  const [hintSlots, setHintSlots] = useState<Slot[]>([]);
  const [undoPulse, setUndoPulse] = useState(false);
  const [goPulse, setGoPulse] = useState(false);
  const [arrowPulse, setArrowPulse] = useState<Dir | null>(null);
  const [shake, shakeButton] = useFlash<string>(400);
  const [impact, flashImpact] = useFlash<Impact>(450);
  const [puff, flashPuff] = useFlash<Cell>(900);
  /** Камень или мост, в который упёрся герой, вздрагивает. */
  const [thingShake, flashThing] = useFlash<string>(500);
  const [ponyBump, setPonyBump] = useState(0);
  const [failed, setFailed] = useState<FailOutcome | null>(null);
  const [stars, setStars] = useState(0);
  const alive = useRef(true);

  const shortest = useMemo(() => (rulesMode ? fewestRules(level) : shortestMeadow(level)) ?? Number.POSITIVE_INFINITY, [level, rulesMode]);
  const levelText = useMemo(() => taskText(level), [level]);
  const dirs = useMemo(() => editorDirs(editor), [editor]);
  const valid = useMemo(() => validLength(level, dirs), [level, dirs]);
  const validDirs = useMemo(() => dirs.slice(0, valid), [dirs, valid]);
  const cells = useMemo(() => pathCells(level, validDirs), [level, validDirs]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, [level]);

  function clearHint() {
    setHintCell(null);
    setHintArrow(null);
    setHintSlots([]);
    setUndoPulse(false);
    setGoPulse(false);
    setArrowPulse(null);
  }

  function bump(button: string | null) {
    if (button) shakeButton(button);
  }

  /** Уровни 1–4: действие редактора районов 1–12 (стрелки по правилам §3.2). */
  function applyArrows(action: EditAction) {
    const r = edit(level, editor, action);
    setEditor(r.state);
    if (r.bump) {
      if (showsImpact(level, editor, action)) flashImpact(impactOf(level, editor, action));
      bump(buttonOf(action));
    }
  }

  /** Уровни 5–7: действие над лентой правил. */
  function applyRules(action: RuleAction) {
    const r = editRules(level, rules, action);
    setRules(r.state);
    if (r.bump) bump(action.type === 'dir' ? action.dir : action.type === 'undo' ? 'undo' : null);
  }

  function act(arrows: EditAction, ruleAction: RuleAction) {
    if (phase !== 'build') return;
    clearHint();
    setFailed(null);
    if (rulesMode) applyRules(ruleAction);
    else applyArrows(arrows);
  }

  /** Нажатие на слот правил выбирает его. */
  function selectSlot(slot: Slot) {
    if (phase !== 'build') return;
    clearHint();
    setFailed(null);
    applyRules({ type: 'select', slot });
  }

  function showHint() {
    if (phase !== 'build') return;
    clearHint();
    if (rulesMode) {
      const h = hintRules(level, rules);
      if (h.kind === 'done') setGoPulse(true);
      else {
        // 💡 сама выбирает слот — мигающая кнопка срабатывает с первого нажатия.
        setRules({ ...rules, selected: h.slot });
        if (h.kind === 'set') setArrowPulse(h.dir);
        else setUndoPulse(true);
      }
      return;
    }
    const h = hintMeadow(level, validDirs);
    if (h.kind === 'step') setHintCell(move(cells[cells.length - 1], h.dir));
    else if (h.kind === 'undo') {
      setHintCell(h.remove > 0 ? h.cell : null);
      setUndoPulse(true);
    } else setGoPulse(true);
  }

  function resetRun() {
    setPonyAt(level.start);
    setView(initialView(level));
    setTrail([]);
    setActiveStep(null);
    setActiveSlot(null);
    setMood('idle');
    setPhase('build');
  }

  /** Неудача: герой грустит, после паузы поле возвращается; потом мигает виноватая карточка. */
  async function fail(outcome: FailOutcome, then: () => void) {
    setMood('sad');
    setFailed(outcome);
    await wait(SAD_MS);
    if (!alive.current) return;
    resetRun();
    then();
  }

  /** Удар о поднятый мост, камень или пустую яму: звёздочка у края клетки, вздрагивают герой и препятствие. */
  function hit(at: Cell, dir: Dir) {
    setPonyBump((n) => n + 1);
    flashImpact({ cell: at, dir });
    flashThing(key(move(at, dir)));
  }

  async function goArrows() {
    const sim = simulate(level, validDirs);
    let v = initialView(level);
    for (let i = 1; i < sim.frames.length; i++) {
      if (!alive.current) return;
      const f = sim.frames[i];
      setPonyAt(f.at);
      setActiveStep(i - 1);
      v = applyFrame(v, f);
      setView(v);
      await wait(STEP_MS);
    }
    if (!alive.current) return;
    const end = sim.frames[sim.frames.length - 1].at;
    if (sim.end === 'bump' && sim.bump) {
      const b = sim.bump;
      hit(end, b.dir);
      await fail(BUMP_FAIL[b.why], () => setHintArrow(b.index));
      return;
    }
    if (sim.end === 'short') {
      flashPuff(end);
      await fail({ kind: 'deadEnd' }, () => {});
      return;
    }
    win(starsFor(validDirs.length, shortest));
  }

  async function goRules() {
    const run = runRules(level, rules);
    const walked: Cell[] = [level.start];
    // Поле меняется и на прогоне правил: цветы опускают мосты, камни катятся (как на прогоне стрелок).
    let v = initialView(level);
    for (let i = 1; i < run.frames.length; i++) {
      if (!alive.current) return;
      const f = run.frames[i];
      setPonyAt(f.at);
      setActiveSlot(run.by[i - 1]);
      v = applyFrame(v, f);
      setView(v);
      walked.push(f.at);
      setTrail([...walked]);
      await wait(RULE_STEP_MS);
    }
    if (!alive.current) return;
    const end = run.frames[run.frames.length - 1].at;
    if (run.end === 'arrive') {
      win(starsFor(rulesCost(rules), shortest));
      return;
    }
    if (run.end === 'bump' && run.bump) hit(end, run.bump.dir);
    else flashPuff(end);
    const outcome: FailOutcome = { kind: run.end === 'bump' ? 'ruleBump' : run.end === 'loop' ? 'ruleLoop' : 'noStart' };
    await fail(outcome, () => setHintSlots(run.blame));
  }

  function win(earned: number) {
    setMood('win');
    setStars(earned);
    setPhase('won');
    onComplete(earned, 0);
    void wait(WIN_MS).then(() => {
      if (alive.current) setPhase('done');
    });
  }

  async function go() {
    if (phase !== 'build') return;
    clearHint();
    setFailed(null);
    setPhase('running');
    setMood('idle');
    if (rulesMode) await goRules();
    else await goArrows();
  }

  /** След правил: каждая клетка один раз, со стыками ко всем соседям по ходу (петля проходит по своим клеткам). */
  const trailTiles = useMemo(() => trailSides(trail), [trail]);
  const shaking = (at: Cell) => (thingShake && thingShake.value === key(at) ? { key: thingShake.n, cls: 'shake' } : { key: 0, cls: undefined });
  const place = (c: Cell) => `translate(${c.x * CELL} ${c.y * CELL})`;

  const ground = (
    <>
      {(meadow.paint ?? []).map((p) => (
        <g key={`p-${key(p.at)}`} transform={place(p.at)}>
          <PaintTile size={CELL} color={p.color} />
        </g>
      ))}
      {trailTiles.map((t) => (
        <PathTile key={`t-${key(t.at)}`} at={t.at} size={CELL} sides={t.sides} />
      ))}
    </>
  );
  const under = (
    <>
      {(meadow.pits ?? []).map((at) => (
        <g key={`pit-${key(at)}`} transform={place(at)}>
          <Pit size={CELL} filled={view.stones.some((s) => s.sunk && sameCell(s.at, at))} />
        </g>
      ))}
      {(meadow.bridges ?? []).map((b) => {
        const across = isWater(level, move(b.at, 'up')) || isWater(level, move(b.at, 'down'));
        const s = shaking(b.at);
        return (
          <g key={`b-${key(b.at)}`} transform={place(b.at)}>
            <g key={s.key} className={s.cls}>
              <Bridge size={CELL} color={b.color} down={view.open.includes(b.color)} across={across} />
            </g>
          </g>
        );
      })}
      {(meadow.flowers ?? []).map((f) => (
        <g key={`f-${key(f.at)}`} transform={place(f.at)}>
          <ButtonFlower size={CELL} color={f.color} pressed={view.pressed.some((c) => sameCell(c, f.at))} />
        </g>
      ))}
      {view.stones.map((st, i) =>
        st.sunk ? null : (
          <g key={`s-${i}`} className="mstone" style={{ transform: `translate(${st.at.x * CELL}px, ${st.at.y * CELL}px)` }}>
            <g key={shaking(st.at).key} className={shaking(st.at).cls}>
              <Stone size={CELL} />
            </g>
          </g>
        ),
      )}
    </>
  );

  const building = phase === 'build';
  return (
    <div className={isDarkDistrict(level.district) ? 'level level--dark' : 'level'} style={{ background: backgroundCss(level.district) }}>
      <DistrictEffects district={level.district} />
      <header className="level__top">
        <button className="btn btn--round" onClick={onMap} aria-label="Карта">
          <MapIcon />
        </button>
        <TaskBadge task={level.task} locked={false} got={[]} blame={null} merged={phase === 'won' || phase === 'done'} district={level.district} arch={false} />
      </header>
      {parentHints && (
        <p className="level__hint" role="note" aria-live="polite">
          {phase === 'won' || phase === 'done' ? '' : failed ? failText(failed) : levelText}
        </p>
      )}
      <div className="level__field" style={{ '--cols': level.cols, '--rows': level.rows } as CSSProperties}>
        <Board
          level={level}
          cells={rulesMode ? [] : cells}
          ponyAt={ponyAt}
          picked={new Set()}
          hintCell={hintCell}
          mood={mood}
          look={look}
          bumpId={ponyBump}
          impact={impact}
          puff={puff}
          ground={ground}
          under={under}
        />
      </div>
      {rulesMode ? (
        <RuleStrip
          slots={slots}
          value={(slot) => slotValue(rules, slot)}
          selected={rules.selected}
          active={activeSlot}
          hinted={hintSlots}
          disabled={!building}
          onSelect={(slot) => selectSlot(slot)}
        />
      ) : (
        <ProgramStrip
          blocks={editor.blocks}
          active={activeStep}
          open={false}
          selectable={false}
          selected={null}
          validLength={valid}
          hinted={hintArrow}
          onSelect={() => {}}
        />
      )}
      <Controls
        disabled={!building}
        arrowsDisabled={!rulesMode && isComplete(level, validDirs)}
        shakeKey={shake?.value ?? null}
        shakeId={shake?.n ?? 0}
        undoPulse={undoPulse}
        goPulse={goPulse}
        repeatAllowed={false}
        repeatOpen={false}
        repeatPulse={false}
        arrowPulse={arrowPulse}
        onDir={(dir) => act({ type: 'dir', dir }, { type: 'dir', dir })}
        onUndo={() => act({ type: 'undo' }, { type: 'undo' })}
        onClear={() => act({ type: 'clear' }, { type: 'clear' })}
        onHint={showHint}
        onGo={() => void go()}
        onRepeat={() => {}}
        onTimes={() => {}}
        compact
      />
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
