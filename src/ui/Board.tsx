import { useEffect, useState, type ReactNode } from 'react';
import type { Cell, Item, Level } from '../core/types';
import { key, move } from '../core/grid';
import { connections } from '../core/path';
import type { PonyColors, PonyMood, PonyStage } from '../theme/pony/Pony';
import { HeroSprite } from '../theme/pony/Hero';
import type { Hero } from '../pet/pet';
import { Castle } from '../theme/pony/Castle';
import { Apple, Puddle, Rock, Tree } from '../theme/pony/Scenery';
import { PathTile } from '../theme/pony/PathTile';
import { Glade } from '../theme/pony/Glade';
import { Arch, Berry, Flower, Gate, Key } from '../theme/pony/Things';
import { Plate } from '../theme/pony/Plate';
import { AppleBasket, DigitBead } from '../theme/pony/Numbers';
import { ImpactStar, Puff } from '../theme/pony/Effects';
import { Water } from '../theme/pony/Meadow';
import type { Flash } from './fx/useFlash';
import type { Impact } from './fx/impact';

export const CELL = 110;

/** Как выглядит питомец на поле: герой, цвета и этап (§7, §7.2). */
export interface PonyLook {
  hero: Hero;
  colors: PonyColors;
  stage: PonyStage;
}

interface Props {
  level: Level;
  cells: readonly Cell[];
  ponyAt: Cell;
  picked: ReadonlySet<string>;
  hintCell: Cell | null;
  mood: PonyMood;
  look?: PonyLook;
  /** Растёт при каждом ударе о сломанную стрелку; 0 — удара не было. */
  bumpId?: number;
  /** Звёздочка удара у края клетки (§3.2). */
  impact?: Flash<Impact> | null;
  /** Облачко «пуф» над концом дорожки — тупик (§3.3). */
  puff?: Flash<Cell> | null;
  /** Решётка ворот трясётся — пони пришла без ключика (§4.2). */
  gateShake?: Flash<true> | null;
  /** «Угадай, куда придёт»: замок не рисуется — он и есть ответ (§4.7). */
  hideCastle?: boolean;
  /** Слой под героем (метка, пунктирная дорожка) и над ним (нажимаемые клетки, радуга) — «угадай-поляна». */
  under?: ReactNode;
  over?: ReactNode;
  /** Слой земли под дорожкой — «Если-поляна»: цветные клетки правил (§4.12). */
  ground?: ReactNode;
}

const place = (c: Cell) => `translate(${c.x * CELL} ${c.y * CELL})`;

/**
 * Препятствие: чаще деревья, между ними камни и прудики — вид зависит только от клетки. «Если-поляна» (§4.12):
 * речка — вода, остальное — только деревья (камень и прудик там спутать с толкаемым камнем и речкой).
 */
function Obstacle({ at, water, meadow }: { at: Cell; water: boolean; meadow: boolean }) {
  if (water) return <Water size={CELL} />;
  if (meadow) return <Tree size={CELL} />;
  if ((at.x + at.y) % 2 === 0) return <Tree size={CELL} />;
  return (at.x * 3 + at.y) % 4 === 1 ? <Puddle size={CELL} /> : <Rock size={CELL} />;
}

/** Травинки на клетках луга — без смысла для игры, просто живой луг. */
function Tufts({ at }: { at: Cell }) {
  const n = (at.x * 7 + at.y * 13) % 5;
  if (n > 1) return null;
  const x = at.x * CELL + (n === 0 ? 22 : 78);
  const y = at.y * CELL + (n === 0 ? 84 : 26);
  return (
    <path
      d={`M${x - 7} ${y} q 1 -8 -2 -12 M${x} ${y} q 0 -10 2 -15 M${x + 7} ${y} q 0 -7 4 -10`}
      stroke="#7fcf63"
      strokeWidth={3}
      strokeLinecap="round"
      fill="none"
    />
  );
}
const IMPACT = CELL * 0.6;

/** Звёздочка удара — на краю клетки со стороны удара или в центре клетки. */
function impactPlace({ cell, dir }: Impact) {
  const side = dir ? move({ x: 0, y: 0 }, dir) : { x: 0, y: 0 };
  const x = (cell.x + 0.5 + side.x / 2) * CELL - IMPACT / 2;
  const y = (cell.y + 0.5 + side.y / 2) * CELL - IMPACT / 2;
  return `translate(${x} ${y})`;
}

function ItemSprite({ item }: { item: Item }) {
  switch (item.kind) {
    case 'apple':
      return <Apple size={CELL} />;
    case 'flower':
      return <Flower size={CELL} color={item.color} />;
    case 'key':
      return <Key size={CELL} />;
    case 'letter':
    case 'picture':
      return <Glade item={item} size={CELL} />;
    case 'syllable':
      return <Plate syllable={item.syllable} size={CELL} />;
    case 'berry':
      return <Berry size={CELL} dots={item.dots} />;
    case 'arch':
      // Проход арки — под героем; каменная арка — над ним (см. ниже): герой идёт сквозь неё.
      return <Arch size={CELL} part="back" />;
    case 'digit':
      return <DigitBead size={CELL} n={item.n} />;
    case 'basket':
      return <AppleBasket size={CELL} apples={item.apples} />;
  }
}

/** Дольше самой длинной анимации прыжка поляны (задержка 0.25 с + 0.45 с). */
const BOUNCE_MS = 800;

export function Board({
  level,
  cells,
  ponyAt,
  picked,
  hintCell,
  mood,
  look,
  bumpId = 0,
  impact = null,
  puff = null,
  gateShake = null,
  hideCastle = false,
  under = null,
  over = null,
  ground = null,
}: Props) {
  const w = level.cols * CELL;
  const h = level.rows * CELL;
  const keyItem = level.items.find((it) => it.kind === 'key');
  const arch = level.items.find((it) => it.kind === 'arch');
  const archPassed = !!arch && picked.has(key(arch.at));
  // Ворота открываются, как только пони подобрала ключик и прошла арку (§4.8) во время прогона.
  const gateClosed = (!!level.locked && !(keyItem && picked.has(key(keyItem.at)))) || (!!arch && !archPassed);
  const grid: Cell[] = [];
  for (let y = 0; y < level.rows; y++) for (let x = 0; x < level.cols; x++) grid.push({ x, y });
  /** Нажатый предмет подпрыгивает — вместо озвучки «А — арбуз» (§3.1). n перезапускает анимацию. */
  const [tapped, setTapped] = useState<{ at: string; n: number } | null>(null);
  const tap = (at: string) => setTapped((prev) => ({ at, n: (prev?.n ?? 0) + 1 }));
  // Прыжок конечен: после него (или когда предмет подобран) метка гаснет, иначе заново
  // появившаяся поляна (после «заново») подпрыгнула бы сама.
  const tappedPicked = tapped !== null && picked.has(tapped.at);
  useEffect(() => {
    if (!tapped) return;
    if (tappedPicked) {
      setTapped(null);
      return;
    }
    const timer = setTimeout(() => setTapped(null), BOUNCE_MS);
    return () => clearTimeout(timer);
  }, [tapped, tappedPicked]);

  return (
    <svg className="board" viewBox={`0 0 ${w} ${h}`}>
      <defs>
        <linearGradient id="board-meadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9eda0" />
          <stop offset="1" stopColor="#93d978" />
        </linearGradient>
      </defs>
      {/* Луг: мягкий травяной ковёр с каймой, клетки — светлые подушечки. */}
      <rect x={-6} y={-6} width={w + 12} height={h + 12} rx={34} fill="#6fbf57" />
      <rect x={-6} y={-6} width={w + 12} height={h + 6} rx={34} fill="url(#board-meadow)" />
      {grid.map((c) => (
        <rect
          key={key(c)}
          x={c.x * CELL + 5}
          y={c.y * CELL + 5}
          width={CELL - 10}
          height={CELL - 10}
          rx={22}
          fill={(c.x + c.y) % 2 === 0 ? '#ccf5b4' : '#c2f0a8'}
        />
      ))}
      {grid.map((c) => (
        <Tufts key={`t-${key(c)}`} at={c} />
      ))}
      {ground}
      {cells.map((c, i) => (
        <PathTile key={key(c)} at={c} size={CELL} sides={connections(cells, i)} />
      ))}
      {level.obstacles.map((o) => (
        <g key={key(o)} transform={place(o)}>
          <Obstacle at={o} water={!!level.meadow?.water?.some((w) => w.x === o.x && w.y === o.y)} meadow={!!level.meadow} />
        </g>
      ))}
      {level.items
        // Арка с поля не исчезает: её проходят, а не подбирают.
        .filter((it) => it.kind === 'arch' || !picked.has(key(it.at)))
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
      {!hideCastle && (
        <g transform={place(level.castle)}>
          <Castle size={CELL} district={level.district} />
        </g>
      )}
      {under}
      {hintCell && (
        <circle className="board__hint" cx={hintCell.x * CELL + CELL / 2} cy={hintCell.y * CELL + CELL / 2} r={CELL / 2 - 10} />
      )}
      <g className="board__pony" style={{ transform: `translate(${ponyAt.x * CELL}px, ${ponyAt.y * CELL}px)` }}>
        {/* key перемонтирует группу, и тряска начинается заново при каждом ударе. */}
        <g key={bumpId} className={bumpId > 0 ? 'shake' : undefined}>
          <HeroSprite hero={look?.hero ?? 'pony'} size={CELL} mood={mood} colors={look?.colors} stage={look?.stage} />
        </g>
      </g>
      {arch && (
        <g transform={place(arch.at)} pointerEvents="none">
          <Arch size={CELL} part="front" passed={archPassed} />
        </g>
      )}
      {over}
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
          <g className="fx-impact">
            <ImpactStar size={IMPACT} />
          </g>
        </g>
      )}
    </svg>
  );
}
