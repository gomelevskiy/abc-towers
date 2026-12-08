import type { Dir, Paint } from '../core/types';
import type { Slot } from '../core/meadow';
import { ArrowIcon } from './icons';
import { PAINT_FILL, PAINT_LINE } from '../theme/pony/Meadow';

interface Props {
  slots: readonly Slot[];
  value(slot: Slot): Dir | null;
  /** Выбранный слот светится: в него ляжет стрелка пульта. */
  selected: Slot;
  /** Слот, по которому сейчас идёт герой (прогон). */
  active: Slot | null;
  /** Слоты, на которых ошибка, — мигают после прогона (петля — все, что ведут по кругу). */
  hinted: readonly Slot[];
  disabled: boolean;
  onSelect(slot: Slot): void;
}

const LABEL: Record<Slot, string> = { start: 'Старт', red: 'Красная клетка', blue: 'Синяя клетка' };

/** Метка слота: флажок старта или цветная клетка. */
function Mark({ slot }: { slot: Slot }) {
  if (slot === 'start') {
    return (
      <svg className="rules__mark" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M12 34 V 6" stroke="#7c3aed" strokeWidth={4} strokeLinecap="round" />
        <path d="M13 7 Q 22 3 32 9 Q 22 15 13 19 Z" fill="#4ade80" stroke="#15803d" strokeWidth={2.4} strokeLinejoin="round" />
      </svg>
    );
  }
  const color: Paint = slot;
  return (
    <svg className="rules__mark" viewBox="0 0 40 40" aria-hidden="true">
      <rect x={3} y={3} width={34} height={34} rx={9} fill={PAINT_FILL[color]} stroke={PAINT_LINE[color]} strokeWidth={3} />
      <rect x={9} y={9} width={22} height={22} rx={6} fill="none" stroke="#fff" strokeWidth={2.5} strokeDasharray="5 4" opacity={0.8} />
    </svg>
  );
}

/**
 * «Если-поляна», уровни правил (§4.12): лента из слотов — «старт» и по слоту на каждый цвет поля. В слоте — метка
 * (флажок или цветная клетка) и стрелка; пустой слот — пунктир («иди прямо»). Нажатие выбирает слот.
 */
export function RuleStrip({ slots, value, selected, active, hinted, disabled, onSelect }: Props) {
  return (
    <div className="strip rules" aria-label="Правила">
      {slots.map((slot) => {
        const dir = value(slot);
        const cls = [
          'rules__slot',
          `rules__slot--${slot}`,
          selected === slot && !disabled && 'rules__slot--chosen',
          active === slot && 'strip__chip--active',
          hinted.includes(slot) && 'strip__chip--hint',
        ]
          .filter(Boolean)
          .join(' ');
        return (
          <button key={slot} className={cls} disabled={disabled} onClick={() => onSelect(slot)} aria-label={LABEL[slot]} aria-pressed={selected === slot}>
            <Mark slot={slot} />
            {dir ? <ArrowIcon dir={dir} className="strip__arrow" /> : <span className="rules__empty" />}
          </button>
        );
      })}
    </div>
  );
}
