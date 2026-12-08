import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { feedOutcome, stageOf, type Food, type Pet } from '../pet/pet';
import type { PonyMood } from '../theme/pony/Pony';
import { Basket, Grass } from '../theme/pony/Food';
import { boxCenter, type Point } from './fx/geometry';
import { reaction, type Reaction } from './fx/feeding';
import { GrowthBar, Hearts } from './PetMeters';
import { PetFigure } from './PetFigure';
import { HERO_NAMES, MOUTH_AT } from '../theme/pony/Hero';
import { MapIcon, ToyBoxIcon, WardrobeIcon } from './icons';
import { Apple } from '../theme/pony/Scenery';

/** Еда летит ко рту пони столько же, сколько предмет на значок (.flyer). */
const FLY_MS = 450;
const BURST = [0, 60, 120, 180, 240, 300];

interface Flight {
  food: Food;
  from: Point;
  to: Point;
  n: number;
}

interface Props {
  pet: Pet;
  xp: number;
  onFeed(food: Food): void;
  onMap(): void;
  /** Коробка с игрушками → выбор мини-игры (§7.1). */
  onGames(): void;
  /** Шкаф → гардероб (§7.3). */
  onWardrobe(): void;
  /** Есть открытые вещи, а надето ничего: шкаф в мягкой неподвижной золотой рамке (без мигания). */
  wardrobeGlow?: boolean;
}

function FoodIcon({ food }: { food: Food }) {
  return food === 'grass' ? (
    <svg width={56} height={56} viewBox="0 0 100 100">
      <Grass size={100} />
    </svg>
  ) : (
    <svg width={56} height={56} viewBox="0 0 100 100">
      <Apple size={100} />
    </svg>
  );
}

/** Домик пони (§7): пони крупно, корзинка с едой, шкала роста, энергия. Без текста. */
export function HomeScreen({ pet, xp, onFeed, onMap, onGames, onWardrobe, wardrobeGlow = false }: Props) {
  const [mood, setMood] = useState<PonyMood>('idle');
  const [burst, setBurst] = useState(0);
  const [flight, setFlight] = useState<Flight | null>(null);
  /** Сердечки до последнего кормления — новые наполняются, когда еда долетела. */
  const [heartsFrom, setHeartsFrom] = useState(pet.energy);
  const busy = useRef(false);
  const ponyRef = useRef<HTMLButtonElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));

  /** Пони отвечает: еда летит ко рту, потом настроение; новые нажатия ждут конца ответа. */
  function play(r: Reaction, from?: Point, food?: Food) {
    busy.current = true;
    const rect = ponyRef.current?.getBoundingClientRect();
    const delay = r.fly && from && food && rect ? FLY_MS : 0;
    if (delay && from && food && rect) {
      // Рот героя — своя точка у пони и у дракончика.
      const mouth = MOUTH_AT[pet.hero];
      const to = { x: rect.left + rect.width * mouth.x, y: rect.top + rect.height * mouth.y };
      setFlight((f) => ({ food, from, to, n: (f?.n ?? 0) + 1 }));
      later(FLY_MS, () => setFlight(null));
    }
    later(delay, () => {
      setMood(r.mood);
      if (r.burst) setBurst((n) => n + 1);
    });
    later(delay + r.ms, () => {
      setMood('idle');
      busy.current = false;
    });
  }

  function tapPony() {
    if (busy.current) return;
    play(reaction('tap')!);
  }

  function feed(food: Food, e: MouseEvent<HTMLButtonElement>) {
    if (busy.current) return;
    const outcome = feedOutcome(pet, food);
    const r = reaction(outcome, food);
    if (!r) return;
    if (outcome === 'ate') {
      // Еда засчитывается сразу (уход с экрана её не потеряет), сердечко наполняется, когда она долетит.
      setHeartsFrom(pet.energy);
      onFeed(food);
    }
    play(r, boxCenter(e.currentTarget.getBoundingClientRect()), food);
  }

  return (
    <div className="home">
      <header className="home__top">
        <button className="btn btn--round" onClick={onMap} aria-label="Карта">
          <MapIcon />
        </button>
        <Hearts value={pet.energy} from={heartsFrom} delayMs={FLY_MS} />
        <GrowthBar xp={xp} color={pet.color} hero={pet.hero} />
      </header>
      <button ref={ponyRef} className="home__pony" onClick={tapPony} aria-label={HERO_NAMES[pet.hero]}>
        <PetFigure stage={stageOf(xp)} color={pet.color} hero={pet.hero} size={400} mood={mood} />
        {burst > 0 && (
          <span key={burst} className="home__burst" aria-hidden="true">
            {BURST.map((a) => (
              <span key={a} className="home__heart" style={{ '--a': `${a}deg` } as CSSProperties}>
                ♥
              </span>
            ))}
          </span>
        )}
      </button>
      <div className="home__food">
        <button className="btn home__dish" onClick={(e) => feed('grass', e)} aria-label="Травка">
          <svg width={110} height={110} viewBox="0 0 100 100" aria-hidden="true">
            <Grass size={100} />
          </svg>
        </button>
        <button className="btn home__dish" disabled={pet.apples === 0} onClick={(e) => feed('apple', e)} aria-label="Яблочко">
          <svg width={110} height={110} viewBox="0 0 100 100" aria-hidden="true">
            <Basket size={100} apples={pet.apples} />
          </svg>
        </button>
        <button className="btn home__dish home__toys" onClick={onGames} aria-label="Игрушки">
          <ToyBoxIcon className="icon icon--toys" />
        </button>
        <button className={`btn home__dish home__wardrobe${wardrobeGlow ? ' home__wardrobe--glow' : ''}`} onClick={onWardrobe} aria-label="Гардероб">
          <WardrobeIcon className="icon icon--toys" />
        </button>
      </div>
      {flight && (
        <div
          key={flight.n}
          className="flyer"
          aria-hidden="true"
          style={
            {
              left: flight.from.x,
              top: flight.from.y,
              '--dx': `${flight.to.x - flight.from.x}px`,
              '--dy': `${flight.to.y - flight.from.y}px`,
            } as CSSProperties
          }
        >
          <span className="flyer__item">
            <FoodIcon food={flight.food} />
          </span>
        </div>
      )}
    </div>
  );
}
