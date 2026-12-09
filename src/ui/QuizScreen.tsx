import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Cell, Level } from '../core/types';
import { expand, type Block } from '../core/program';
import { pathCells } from '../core/path';
import { key, sameCell } from '../core/grid';
import { attemptStars } from '../core/stars';
import { canMark, isRightGuess, rightCard, routeOf } from '../core/quiz';
import type { PonyMood } from '../theme/pony/Pony';
import { PET_PALETTE } from '../theme/pony/palette';
import { walkingStage } from '../theme/pony/PetSprite';
import { HoofMark, MarkFrame, Rainbow, Route } from '../theme/pony/Quiz';
import { DistrictEffects } from '../theme/pony/DistrictEffects';
import { backgroundCss, isDarkDistrict } from '../theme/pony/backgrounds';
import { stageOf, type Pet } from '../pet/pet';
import { Board, CELL, type PonyLook } from './Board';
import { useFlash } from './fx/useFlash';
import { Confetti } from './fx/Confetti';
import { ProgramStrip } from './ProgramStrip';
import { ResultOverlay } from './ResultOverlay';
import { TaskBadge } from './TaskBadge';
import { MapIcon, PlayIcon } from './icons';
import { failText, taskText, type FailOutcome } from '../content/parentText';

const STEP_MS = 500;
/** Сколько герой грустит после промаха, прежде чем вернуться на старт. */
const SAD_MS = 1500;
/** Сколько герой прыгает под салютом (и радугой), прежде чем показать звёзды. */
const WIN_MS = 1400;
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

const place = (c: Cell) => `translate(${c.x * CELL} ${c.y * CELL})`;

/**
 * «Угадай-поляна» (§4.7): программа дана, ребёнок её читает. Пульта, ⟲, 🗑, 🔁 и 💡 нет.
 * predict — нажать клетку (копытце-метка), потом ▶; chooseProgram — нажать карточку-ленту.
 */
export function QuizScreen({ level, hasNext, parentHints, pet, xp, onComplete, onNext, onReplay, onMap, onHome }: Props) {
  const quiz = level.quiz!;
  const predict = quiz.kind === 'predict';
  /** Питомец на старте уровня: после победы App присылает новый, но на поле герой не меняется до карточки. */
  const [before] = useState(() => ({ pet, xp }));
  const look: PonyLook = { hero: before.pet.hero, colors: PET_PALETTE[before.pet.color], stage: walkingStage(stageOf(before.xp)) };
  const [phase, setPhase] = useState<Phase>('build');
  const [ponyAt, setPonyAt] = useState<Cell>(level.start);
  const [mood, setMood] = useState<PonyMood>('idle');
  /** Текущий шаг прогона — подсвечивается стрелка ленты. */
  const [activeStep, setActiveStep] = useState<number | null>(null);
  /** Карточка, чья программа сейчас идёт. */
  const [runningCard, setRunningCard] = useState<number | null>(null);
  const [mark, setMark] = useState<Cell | null>(null);
  const [markShake, shakeMark] = useFlash<true>(450);
  const [puff, flashPuff] = useFlash<Cell>(900);
  /** Неверные карточки, которые уже пробовали: тусклые, больше не нажимаются. */
  const [spent, setSpent] = useState<ReadonlySet<number>>(() => new Set());
  /** Номер попытки: от него звёзды (§4.7). */
  const [attempt, setAttempt] = useState(1);
  const [failed, setFailed] = useState<FailOutcome | null>(null);
  const [rainbow, setRainbow] = useState<Cell | null>(null);
  const [stars, setStars] = useState(0);
  const alive = useRef(true);
  const [route] = useState(() => routeOf(level));

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, [level]);

  /** Герой проходит программу по клеткам; null — экран закрыли посреди прогона. */
  async function walk(program: readonly Block[]): Promise<Cell | null> {
    const cells = pathCells(level, expand(program));
    for (let i = 1; i < cells.length; i++) {
      if (!alive.current) return null;
      setPonyAt(cells[i]);
      setActiveStep(i - 1);
      await wait(STEP_MS);
    }
    return alive.current ? cells[cells.length - 1] : null;
  }

  async function win(end: Cell) {
    const earned = attemptStars(attempt);
    setMood('win');
    if (predict) setRainbow(end);
    setStars(earned);
    setPhase('won');
    onComplete(earned, 0);
    await wait(WIN_MS);
    if (alive.current) setPhase('done');
  }

  /** Промах: герой грустит, потом возвращается на старт, и можно пробовать снова. */
  async function miss(end: Cell, outcome: FailOutcome, card: number | null) {
    setMood('sad');
    setFailed(outcome);
    if (predict) shakeMark(true);
    else flashPuff(end);
    await wait(SAD_MS);
    if (!alive.current) return;
    setPonyAt(level.start);
    setActiveStep(null);
    setRunningCard(null);
    setMood('idle');
    setMark(null);
    if (card !== null) setSpent((s) => new Set(s).add(card));
    setAttempt((a) => a + 1);
    setPhase('build');
  }

  async function go() {
    if (phase !== 'build' || quiz.kind !== 'predict' || !mark) return;
    setFailed(null);
    setPhase('running');
    const end = await walk(quiz.program);
    if (!end) return;
    if (isRightGuess(level, mark)) await win(end);
    else await miss(end, { kind: 'wrongGuess' }, null);
  }

  async function choose(card: number) {
    if (phase !== 'build' || quiz.kind !== 'chooseProgram' || spent.has(card)) return;
    setFailed(null);
    setPhase('running');
    setRunningCard(card);
    const end = await walk(quiz.cards[card]);
    if (!end) return;
    if (card === rightCard(level)) await win(end);
    else await miss(end, { kind: 'wrongCard' }, card);
  }

  function tapCell(c: Cell) {
    if (phase !== 'build' || !canMark(level, c)) return;
    setFailed(null);
    setMark(c);
  }

  const grid: Cell[] = [];
  for (let y = 0; y < level.rows; y++) for (let x = 0; x < level.cols; x++) grid.push({ x, y });

  const under = (
    <>
      {!predict && <Route cells={route} cell={CELL} />}
      {mark && (
        // Выбранная клетка: яркая рамка и крупное копытце цвета гривы героя. Правильный ответ не подсвечивается никогда.
        <g transform={place(mark)} pointerEvents="none">
          <g key={`${key(mark)}-${markShake?.n ?? 0}`} className={markShake ? 'quiz-mark shake' : 'quiz-mark'}>
            <MarkFrame size={CELL} />
            <g className="quiz-mark__hoof">
              <HoofMark size={CELL} fill={look.colors.mane} />
            </g>
          </g>
        </g>
      )}
    </>
  );
  const over = (
    <>
      {predict &&
        phase === 'build' &&
        grid
          .filter((c) => canMark(level, c))
          .map((c) => (
            <rect
              key={key(c)}
              className="quiz-cell"
              x={c.x * CELL}
              y={c.y * CELL}
              width={CELL}
              height={CELL}
              fill="transparent"
              role="button"
              aria-label={`Клетка ${c.x + 1}, ${c.y + 1}`}
              aria-pressed={mark !== null && sameCell(mark, c)}
              onClick={() => tapCell(c)}
            />
          ))}
      {rainbow && (
        <g transform={place(rainbow)} pointerEvents="none">
          <g className="fx-rainbow">
            <Rainbow size={CELL} />
          </g>
        </g>
      )}
    </>
  );

  return (
    <div className={isDarkDistrict(level.district) ? 'level level--dark' : 'level'} style={{ background: backgroundCss(level.district) }}>
      <DistrictEffects district={level.district} />
      <header className="level__top">
        <button className="btn btn--round" onClick={onMap} aria-label="Карта">
          <MapIcon />
        </button>
        {predict ? (
          // Замка на поле нет — на значке копытце-метка: «поставь метку, куда придёт».
          <div className="task" role="group" aria-label="Задание">
            <svg className="task__castle" viewBox="0 0 100 100" aria-hidden="true">
              <HoofMark size={100} />
            </svg>
          </div>
        ) : (
          <TaskBadge task={level.task} locked={false} got={[]} district={level.district} />
        )}
      </header>
      {parentHints && (
        <p className="level__hint" role="note" aria-live="polite">
          {phase === 'won' || phase === 'done' ? '' : failed ? failText(failed) : taskText(level)}
        </p>
      )}
      <div className="level__field" style={{ '--cols': level.cols, '--rows': level.rows } as CSSProperties}>
        <Board
          level={level}
          cells={[level.start]}
          ponyAt={ponyAt}
          picked={new Set()}
          hintCell={null}
          mood={mood}
          look={look}
          puff={puff}
          hideCastle={predict}
          under={under}
          over={over}
        />
      </div>
      {quiz.kind === 'predict' ? (
        <>
          <ProgramStrip
            blocks={quiz.program}
            active={activeStep}
            open={false}
            selectable={false}
            selected={null}
            validLength={Number.POSITIVE_INFINITY}
            hinted={null}
            onSelect={() => {}}
          />
          <div className="controls">
            <button className="btn btn--go" disabled={phase !== 'build' || !mark} onClick={() => void go()} aria-label="Поехали">
              <PlayIcon className="icon icon--go" />
            </button>
          </div>
        </>
      ) : (
        <div className="quiz__cards">
          {quiz.cards.map((card, i) => {
            const cls = ['quiz__card', spent.has(i) && 'quiz__card--spent', runningCard === i && 'quiz__card--active']
              .filter(Boolean)
              .join(' ');
            return (
              <button
                key={i}
                className={cls}
                disabled={phase !== 'build' || spent.has(i)}
                onClick={() => void choose(i)}
                aria-label={`Программа ${i + 1}`}
              >
                <ProgramStrip
                  blocks={card}
                  active={runningCard === i ? activeStep : null}
                  open={false}
                  selectable={false}
                  selected={null}
                  validLength={Number.POSITIVE_INFINITY}
                  hinted={null}
                  onSelect={() => {}}
                  label={null}
                />
              </button>
            );
          })}
        </div>
      )}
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
