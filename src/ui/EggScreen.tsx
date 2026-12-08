import { useEffect, useReducer } from 'react';
import { HEROES, PET_COLORS, stageOf, type Hero, type PetColor } from '../pet/pet';
import { PetFigure } from './PetFigure';
import { MORPH_MS, Morph } from './fx/Morph';
import { ArrowIcon } from './icons';
import { EGG_START, eggPick } from './eggPick';
import { HERO_NAMES } from '../theme/pony/Hero';

/** Подпись для взрослых и скринридера; ребёнок видит только картинки. */
const NAMES: Record<PetColor, string> = {
  pink: 'Розовое яйцо',
  violet: 'Сиреневое яйцо',
  sky: 'Голубое яйцо',
  mint: 'Мятное яйцо',
  sun: 'Солнечное яйцо',
  peach: 'Персиковое яйцо',
};
/** Как герой выглядит на кнопке выбора: с рогом/рожками, в «своём» цвете (дракончик — мятный, как на референсе). */
const HERO_LOOK: Record<Hero, PetColor> = { pony: 'pink', dragon: 'mint' };

/** Выбранное яйцо подпрыгивает, прежде чем открыть карту. */
const CHOSEN_MS = 1200;
const GROW_DELAY_MS = 600;

interface Props {
  /** Опыт, уже накопленный звёздами (старое сохранение): из яйца сразу вырастает нужный этап. */
  xp: number;
  onChoose(color: PetColor, hero: Hero): void;
}

/** Старт питомца (§7, §7.2): сначала герой — единорог или дракончик, затем шесть яиц разных цветов. Без текста. */
export function EggScreen({ xp, onChoose }: Props) {
  const [pick, dispatch] = useReducer(eggPick, EGG_START);
  const grown = stageOf(xp);
  useEffect(() => {
    if (pick.step !== 'chosen') return;
    const timer = setTimeout(() => onChoose(pick.color, pick.hero), grown === 'egg' ? CHOSEN_MS : GROW_DELAY_MS + MORPH_MS);
    return () => clearTimeout(timer);
  }, [pick, grown, onChoose]);

  return (
    <div className="eggs">
      {pick.step === 'chosen' && (
        <div className="eggs__chosen">
          <Morph from="egg" to={grown} color={pick.color} hero={pick.hero} size={360} delayMs={GROW_DELAY_MS} mood="happy" />
        </div>
      )}
      {pick.step === 'hero' && (
        <div className="eggs__row eggs__row--heroes">
          {HEROES.map((h) => (
            <button key={h} className="btn eggs__hero" onClick={() => dispatch({ type: 'hero', hero: h, now: performance.now() })} aria-label={HERO_NAMES[h]}>
              <PetFigure stage="horn" color={HERO_LOOK[h]} hero={h} size={260} />
            </button>
          ))}
        </div>
      )}
      {pick.step === 'egg' && (
        <>
          <button className="btn btn--round btn--arrow eggs__back" onClick={() => dispatch({ type: 'back', now: performance.now() })} aria-label="Назад к выбору героя">
            <ArrowIcon dir="left" className="icon" />
          </button>
          <div className="eggs__row eggs__row--eggs">
            {PET_COLORS.map((c) => (
              <button key={c} className="btn eggs__pick" onClick={() => dispatch({ type: 'egg', color: c, now: performance.now() })} aria-label={NAMES[c]}>
                <PetFigure stage="egg" color={c} hero={pick.hero} size={150} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
