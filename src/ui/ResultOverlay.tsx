import { stageOf, type Pet } from '../pet/pet';
import { MORPH_SWAP_MS, Morph } from './fx/Morph';
import { GrowthBar, Hearts } from './PetMeters';
import { Apple } from '../theme/pony/Scenery';
import { Basket } from '../theme/pony/Food';
import { HomeIcon, MapIcon, PlayIcon, ReplayIcon, StarIcon } from './icons';

/** Питомец и опыт — до уровня и после: карточка показывает разницу (§7). */
export interface PetSnapshot {
  pet: Pet;
  xp: number;
}

/** Звёзды прилетают по одной (задержки 0,2 / 0,6 / 1,0 с); потом — питомец. */
const AFTER_STARS_MS = 1400;

interface Props {
  stars: number;
  hasNext: boolean;
  before: PetSnapshot;
  after: PetSnapshot;
  onNext(): void;
  onReplay(): void;
  onMap(): void;
  onHome(): void;
}

export function ResultOverlay({ stars, hasNext, before, after, onNext, onReplay, onMap, onHome }: Props) {
  const from = stageOf(before.xp);
  const to = stageOf(after.xp);
  // Шкала появляется вместе с новым этапом, чтобы не выдать его раньше превращения.
  const barDelay = AFTER_STARS_MS + (from === to ? 0 : MORPH_SWAP_MS);
  const apples = after.pet.apples - before.pet.apples;
  const tired = after.pet.energy === 0;
  return (
    <div className="overlay">
      <div className="overlay__card overlay__card--pet">
        <Morph from={from} to={to} color={after.pet.color} hero={after.pet.hero} size={220} delayMs={AFTER_STARS_MS} mood="happy" />
        <div className="overlay__side">
          <div className="stars">
            {[1, 2, 3].map((i) => (
              // Звёзды прилетают по одной (§3.3).
              <span key={i} className={i <= stars ? 'star star--on' : 'star'} style={{ animationDelay: `${0.2 + (i - 1) * 0.4}s` }}>
                <StarIcon on={i <= stars} className="star__icon" />
              </span>
            ))}
          </div>
          <GrowthBar xp={after.xp} from={before.xp} color={after.pet.color} hero={after.pet.hero} delayMs={barDelay} />
          <div className="overlay__pet">
            {/* Успешный уровень тратит сердечко (§7). */}
            <Hearts value={after.pet.energy} from={before.pet.energy} delayMs={AFTER_STARS_MS} />
            {apples > 0 && (
              <div className="overlay__apples" aria-hidden="true">
                {Array.from({ length: apples }, (_, i) => (
                  <svg key={i} className="overlay__apple" style={{ animationDelay: `${AFTER_STARS_MS + i * 150}ms` }} viewBox="0 0 100 100">
                    <Apple size={100} />
                  </svg>
                ))}
                <svg width={52} height={52} viewBox="0 0 100 100">
                  <Basket size={100} apples={0} />
                </svg>
              </div>
            )}
          </div>
          <div className="overlay__buttons">
            <button className="btn btn--round" onClick={onReplay} aria-label="Ещё раз">
              <ReplayIcon />
            </button>
            <button className="btn btn--round" onClick={onMap} aria-label="Карта">
              <MapIcon />
            </button>
            {/* Сердечки кончились — пони пора в домик: 🏠 мигает. */}
            {tired && (
              <button className="btn btn--round btn--pulse" onClick={onHome} aria-label="Домик">
                <HomeIcon />
              </button>
            )}
            {hasNext && (
              <button className="btn btn--go" onClick={onNext} aria-label="Дальше">
                <PlayIcon className="icon icon--go" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
