import type { ReactNode } from 'react';
import type { Item, Task } from '../core/types';
import { basketsOf, colorsOf, digitsOf, dotsOf, hasArch, hasKey, syllablesOf } from '../core/tasks';
import { AppleBasket, BasketSlot, CompareSign, DigitBead, DigitSlot } from '../theme/pony/Numbers';
import { Arch, Berry, BerryDots, FLOWER_FILL } from '../theme/pony/Things';
import { plateFill } from '../theme/pony/Plate';
import { wordPicture } from '../content/words';
import { overflow } from './badge';
import { Dot, ItemIcon, PictureIcon, PictureSvg, PlateIcon, SpriteIcon } from './ItemIcon';
import { Castle } from '../theme/pony/Castle';
import { Apple } from '../theme/pony/Scenery';
import { Basket } from '../theme/pony/Food';
import { LipsIcon, LockIcon } from './icons';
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

/** Картинка слова; нет картинки — без неё (плашки остаются), а не падение рендера. Охрана — тест содержимого уровней. */
function wordPictureOrNull(word: string): ReactNode {
  try {
    return <PictureSvg id={wordPicture(word)} />;
  } catch {
    return null;
  }
}

function letters(got: readonly Item[], kind: 'letter' | 'picture'): string[] {
  return got.flatMap((i) => (i.kind === kind ? [i.letter] : []));
}

const slot = (i: number) => targetKey({ kind: 'slot', index: i });

interface IconProps {
  task: Task;
  got: readonly Item[];
  hot: string | null;
  merged: boolean;
  district?: number;
}

function TaskIcon({ task, got, hot, merged, district }: IconProps) {
  switch (task.type) {
    case 'reach':
      return (
        <SpriteIcon className="task__castle">
          <Castle size={100} district={district} />
        </SpriteIcon>
      );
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
          <LipsIcon />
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
              <SpriteIcon>{i < n ? <Apple size={100} /> : <Basket size={100} apples={0} />}</SpriteIcon>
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
    case 'collectInOrder': {
      // Пустые кружки с 1…count точками; подобранная ягодка встаёт в свою клеточку (§4.8).
      const picked = dotsOf(got);
      return (
        <>
          {Array.from({ length: task.count }, (_, i) => (
            <Slot key={i} target={slot(i)} hot={hot} filled={i < picked.length} wrong={i < picked.length && picked[i] !== i + 1}>
              <SpriteIcon>{i < picked.length ? <Berry size={100} dots={picked[i]} /> : <BerryDots size={100} dots={i + 1} />}</SpriteIcon>
            </Slot>
          ))}
        </>
      );
    }
    case 'digitOrder': {
      const picked = digitsOf(got);
      if (task.gap === undefined) {
        // Ряд бледных кружков с цифрой и точками в нужном порядке (вперёд или обратный счёт, §4.9).
        return (
          <>
            {task.row.map((n, i) => (
              <Slot key={i} target={slot(i)} hot={hot} filled={i < picked.length} wrong={i < picked.length && picked[i] !== n}>
                <SpriteIcon>{i < picked.length ? <DigitBead size={100} n={picked[i]} /> : <DigitSlot size={100} n={n} />}</SpriteIcon>
              </Slot>
            ))}
          </>
        );
      }
      // Пропущенная цифра: известные цифры ряда яркие, на месте пропуска «?» (недостающую не показываем).
      return (
        <>
          {task.row.map((n, i) =>
            n === task.gap ? (
              <Slot key={i} target={slot(0)} hot={hot} filled={picked.length > 0} wrong={picked.length > 0 && picked[0] !== n}>
                {picked.length > 0 ? (
                  <SpriteIcon>
                    <DigitBead size={100} n={picked[0]} />
                  </SpriteIcon>
                ) : (
                  <span className="slot__q">?</span>
                )}
              </Slot>
            ) : (
              <span key={i} className="task__given">
                <SpriteIcon>
                  <DigitBead size={100} n={n} />
                </SpriteIcon>
              </span>
            ),
          )}
        </>
      );
    }
    case 'compare': {
      // Знак «где больше / меньше» или корзинка-образец «столько же»; рядом одна клеточка-корзинка (§4.9).
      const picked = basketsOf(got)[0];
      return (
        <>
          {task.mode === 'same' ? (
            <span className="task__given">
              <SpriteIcon>
                <AppleBasket size={100} apples={task.apples} />
              </SpriteIcon>
            </span>
          ) : (
            <svg className="task__compare" viewBox="0 0 150 100" aria-hidden="true">
              <CompareSign mode={task.mode} />
            </svg>
          )}
          <Slot target={slot(0)} hot={hot} filled={picked !== undefined} wrong={picked !== undefined && picked !== task.apples}>
            <SpriteIcon>{picked !== undefined ? <AppleBasket size={100} apples={picked} /> : <BasketSlot size={100} />}</SpriteIcon>
          </Slot>
        </>
      );
    }
    case 'readWord': {
      const picked = syllablesOf(got);
      return (
        <span className="task__reading">
          {wordPictureOrNull(task.syllables.join(''))}
          {/* Победа: плашки съезжаются в слово под картинкой (§4.5). */}
          <span className={merged ? 'task__word task__word--merged' : 'task__word'}>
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

interface Props {
  task: Task;
  locked: boolean;
  /** Подобранное во время прогона — клеточки заполняются по ходу (§4). */
  got: readonly Item[];
  /** Что не так у замка: эта клеточка или замочек мигает. */
  blame?: Target | null;
  /** Задание выполнено: плашки слова съезжаются вместе. */
  merged?: boolean;
  /** Район уровня: в задании «дойди до замка» — замок этого района. */
  district?: number;
  /** На поле арка (§4.8): на значке маленькая арка, она загорается, когда её прошли. */
  arch?: boolean;
}

/** Задание над полем — только картинками: вслух его читает родитель (§2). */
export function TaskBadge({ task, locked, got, blame = null, merged = false, district, arch = false }: Props) {
  const hot = blame ? targetKey(blame) : null;
  return (
    <div className="task" role="group" aria-label="Задание">
      {locked && (
        <span className={hot === 'lock' ? 'task__lock blink' : 'task__lock'} data-target="lock">
          <LockIcon open={hasKey(got)} />
        </span>
      )}
      {arch && (
        <span
          className={['task__arch', hasArch(got) && 'task__arch--passed', hot === 'arch' && 'blink'].filter(Boolean).join(' ')}
          data-target="arch"
        >
          <SpriteIcon>
            <Arch size={100} passed={hasArch(got)} />
          </SpriteIcon>
        </span>
      )}
      <TaskIcon task={task} got={got} hot={hot} merged={merged} district={district} />
      {overflow(task, got).map(({ item, wrong }, i) => {
        const target = targetKey({ kind: 'extra', index: i });
        return (
          <Slot key={target} target={target} hot={hot} filled wrong={wrong}>
            <ItemIcon item={item} />
          </Slot>
        );
      })}
    </div>
  );
}
