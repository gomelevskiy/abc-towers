import { PALETTE } from '../../minigames/coloring';
import { pageById, type PageId } from '../../minigames/coloringPages';

interface Props {
  page: PageId;
  colors: readonly number[];
  /** Тап по области; без него картинка не нажимается (галерея, карточка победы). */
  onFill?(region: number): void;
  /** Только что залитая область и счётчик заливок: чётный/нечётный класс перезапускает прыжок. */
  pop?: { region: number; n: number } | null;
  className?: string;
}

/** Картинка-раскраска (§7.1): области по порядку, сверху — детали без касаний. */
export function ColoringPicture({ page, colors, onFill, pop, className = 'cl-pic' }: Props) {
  const { regions, details } = pageById(page);
  return (
    <svg className={className} viewBox="0 0 400 400" aria-hidden="true">
      <g className="cl-pic__regions">
        {regions.map((d, i) => (
          <path
            key={i}
            d={d}
            fill={PALETTE[colors[i] ?? 0]}
            className={onFill ? `cl-region${pop?.region === i ? (pop.n % 2 ? ' cl-pop' : ' cl-pop-alt') : ''}` : undefined}
            onClick={onFill ? () => onFill(i) : undefined}
          />
        ))}
      </g>
      <g className="cl-pic__details">
        {details.map((x, i) => (
          <path key={i} d={x.d} className={x.dot ? 'cl-dot' : 'cl-line'} />
        ))}
      </g>
    </svg>
  );
}
