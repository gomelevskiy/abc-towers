import { useState } from 'react';
import type { Level } from '../core/types';
import type { SaveData } from '../storage/save';
import { currentIndex, isUnlocked } from '../storage/progress';
import { PetSprite } from '../theme/pony/PetSprite';
import { stageOf, type Pet } from '../pet/pet';
import { GearButton } from './GearButton';
import { HomeIcon, LockIcon, STAR_PATH, TurnIcon } from './icons';
import { backgroundCss } from '../theme/pony/backgrounds';
import { DistrictEffects } from '../theme/pony/DistrictEffects';
import { districtWeather } from '../theme/pony/districtScenes';

const STEP_X = 150;
const PAD = 100;
const HEIGHT = 300;
const RAINBOW = ['#fb7185', '#fbbf24', '#4ade80', '#60a5fa', '#a78bfa'];

const pointFor = (i: number) => ({ x: PAD + i * STEP_X, y: HEIGHT / 2 + Math.sin(i * 1.2) * 50 });

/** Плавная радуга через точки уровней: кривая Катмулла — Рома в кубических Безье. */
function smoothPath(points: readonly { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${p2.x} ${p2.y}`;
  }
  return d;
}

interface Props {
  levels: readonly Level[];
  save: SaveData;
  pet: Pet;
  xp: number;
  initialDistrict?: number;
  onOpen(index: number): void;
  /** Домик пони 🏠 (§6, §7). */
  onHome(district: number): void;
  /** Родительское меню: шестерёнка с удержанием (§6). */
  onParent(): void;
}

/** Номера районов по порядку уровней: [1, 2, …, 7]. */
function districtsOf(levels: readonly Level[]): number[] {
  return [...new Set(levels.map((l) => l.district))];
}

export function MapScreen({ levels, save, pet, xp, initialDistrict, onOpen, onHome, onParent }: Props) {
  const districts = districtsOf(levels);
  const current = currentIndex(levels, save);
  // Всё пройдено — пони стоит у последнего уровня, но ничего не мигает «текущим».
  const ponyIndex = current ?? levels.length - 1;
  const [page, setPage] = useState(() => Math.max(0, districts.indexOf(initialDistrict ?? levels[ponyIndex].district)));

  const district = districts[page];
  const weather = districtWeather(district);
  // Глобальные индексы уровней этой страницы — по ним открываются уровни и считается прогресс.
  const onPage = levels.flatMap((l, i) => (l.district === district ? [i] : []));
  const points = onPage.map((_, j) => pointFor(j));
  const width = PAD * 2 + (onPage.length - 1) * STEP_X;
  const d = smoothPath(points);
  const ponyAt = onPage.indexOf(ponyIndex);

  return (
    <div className="map" style={{ background: backgroundCss(district) }}>
      <DistrictEffects key={district} district={district} />
      {/* Сердечек нет — 🏠 мигает: пони пора покормить. */}
      <button className={pet.energy === 0 ? 'btn btn--round map__home btn--pulse' : 'btn btn--round map__home'} onClick={() => onHome(district)} aria-label="Домик">
        <HomeIcon />
      </button>
      <span className="map__weather" role="img" aria-label={weather.label}>{weather.icon}</span>
      <GearButton className="map__gear" onOpen={onParent} />
      <button
        className="btn btn--round map__turn"
        disabled={page === 0}
        onClick={() => setPage(page - 1)}
        aria-label="Предыдущий район"
      >
        <TurnIcon dir="left" />
      </button>
      <div className="map__page">
        <svg className="map__svg" viewBox={`0 0 ${width} ${HEIGHT}`}>
          <path d={d} fill="none" stroke="#fff" strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" opacity={0.78} className="map__road" />
          {RAINBOW.map((color, i) => (
            <path
              key={color}
              d={d}
              fill="none"
              stroke={color}
              strokeWidth={11}
              strokeLinejoin="round"
              strokeLinecap="round"
              transform={`translate(0 ${(i - 2) * 11})`}
            />
          ))}
          {onPage.map((index, j) => {
            const lvl = levels[index];
            const p = points[j];
            const stars = save.levels[lvl.id] ?? 0;
            const unlocked = isUnlocked(levels, save, index);
            const cls = ['map__node', !unlocked && 'map__node--locked', index === current && 'map__node--current']
              .filter(Boolean)
              .join(' ');
            return (
              <g
                key={lvl.id}
                className={cls}
                transform={`translate(${p.x} ${p.y})`}
                onClick={() => unlocked && onOpen(index)}
                role="button"
                aria-label={`Уровень ${index + 1}`}
              >
                <circle r={46} cy={5} className="map__base" />
                <circle r={46} className="map__circle" />
                <ellipse rx={28} ry={11} cy={-24} className="map__gloss" />
                {unlocked ? (
                  <text y={15} className="map__num">
                    {j + 1}
                  </text>
                ) : (
                  <svg x={-28} y={-28} width={56} height={56} viewBox="0 0 48 48">
                    <LockIcon className="map__lock" />
                  </svg>
                )}
                {stars > 0 &&
                  [0, 1, 2].map((k) => (
                    <path
                      key={k}
                      d={STAR_PATH}
                      transform={`translate(${(k - 1) * 30 - 14} ${k === 1 ? 46 : 40}) scale(0.6)`}
                      className={k < stars ? 'map__star map__star--on' : 'map__star'}
                    />
                  ))}
              </g>
            );
          })}
          {ponyAt >= 0 && (
            <g transform={`translate(${points[ponyAt].x - 45} ${points[ponyAt].y - 140})`} pointerEvents="none">
              <PetSprite stage={stageOf(xp)} color={pet.color} hero={pet.hero} size={90} mood="happy" />
            </g>
          )}
        </svg>
        <div className="map__dots" aria-hidden="true">
          {districts.map((n, i) => (
            <span key={n} className={i === page ? 'map__dot map__dot--on' : 'map__dot'} />
          ))}
        </div>
      </div>
      <button
        className="btn btn--round map__turn"
        disabled={page === districts.length - 1}
        onClick={() => setPage(page + 1)}
        aria-label="Следующий район"
      >
        <TurnIcon dir="right" />
      </button>
    </div>
  );
}
