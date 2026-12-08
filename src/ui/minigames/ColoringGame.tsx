import { useRef, useState } from 'react';
import { COLORING_HINT, ERASER, PALETTE, colorsOf, isBlank, paint, type Coloring } from '../../minigames/coloring';
import { PAGE_IDS, PAGE_NAMES, type PageId } from '../../minigames/coloringPages';
import { CheckIcon, EraserIcon } from '../icons';
import { ColoringPicture } from './ColoringPicture';
import { GameShell } from './GameShell';
import type { RoundProps } from './MiniGameScreen';
import { useGameFx } from './useGameFx';

export const GALLERY_HINT = 'Выбери картинку. Раскраски сохраняются — начатую можно продолжить.';

export interface ColoringProps {
  /** Галерея из сохранения: последняя раскраска каждой картинки. */
  gallery: Coloring | undefined;
  onSave(page: PageId, colors: number[]): void;
}

/**
 * «Раскраска» (§7.1): галерея картинок → картинка крупно и палитра. Свободное творчество: верных ответов нет.
 * Каждая заливка сразу в сохранении; «Готово» — праздник (победа с раскраской на карточке).
 */
export function ColoringGame({ round: _round, start: _start, gallery, onSave, ...shell }: RoundProps & ColoringProps) {
  const [page, setPage] = useState<PageId | null>(null);
  const [colors, setColors] = useState<number[]>([]);
  /** Текущая раскраска без ожидания рендера: быстрые тапы подряд не теряют заливку. */
  const live = useRef<number[]>([]);
  /** «Готово» нажато: до карточки победы заливка и повторное «готово» не работают. */
  const [finished, setFinished] = useState(false);
  const [color, setColor] = useState(1);
  const [pop, setPop] = useState<{ region: number; n: number } | null>(null);
  const fx = useGameFx();

  function open(id: PageId) {
    const start = colorsOf(gallery, id);
    setPage(id);
    live.current = start;
    setColors(start);
  }

  /** Каждая заливка сразу в сохранении: перезагрузка и закрытие вкладки начатое не теряют. */
  function fill(region: number) {
    if (!page || finished || fx.won) return;
    const next = paint(live.current, region, color);
    if (next === live.current) return;
    live.current = next;
    setColors(next);
    onSave(page, next);
    setPop((p) => ({ region, n: (p?.n ?? 0) + 1 }));
  }

  /** «Готово» — только праздник: раскраска уже в сохранении. */
  function done() {
    if (!page || finished || fx.won || isBlank(live.current)) return;
    setFinished(true);
    fx.cheer();
    fx.win();
  }

  if (!page) {
    return (
      <GameShell {...shell} hint={GALLERY_HINT} mood={fx.mood} won={false}>
        <div className="cl-gallery">
          {PAGE_IDS.map((id) => (
            <button key={id} className="btn cl-gallery__item" onClick={() => open(id)} aria-label={PAGE_NAMES[id]}>
              <ColoringPicture page={id} colors={colorsOf(gallery, id)} />
            </button>
          ))}
        </div>
      </GameShell>
    );
  }

  return (
    <GameShell
      {...shell}
      hint={COLORING_HINT}
      mood={fx.mood}
      won={fx.won}
      prize={<ColoringPicture page={page} colors={colors} className="cl-pic cl-prize" />}
    >
      <div className="cl">
        <div className="cl__canvas">
          <ColoringPicture page={page} colors={colors} onFill={fill} pop={pop} />
        </div>
        <div className="cl__side">
          <div className="cl-palette">
            {PALETTE.map((c, i) => (
              <button
                key={c}
                className={`cl-color${i === color ? ' cl-color--on' : ''}${i === ERASER ? ' cl-color--eraser' : ''}`}
                style={{ background: c }}
                onClick={() => setColor(i)}
                aria-label={i === ERASER ? 'Ластик' : 'Цвет'}
                aria-pressed={i === color}
              >
                {i === ERASER && <EraserIcon className="icon cl-color__eraser" />}
              </button>
            ))}
          </div>
          <button className="btn btn--go cl__done" onClick={done} disabled={finished || isBlank(colors)} aria-label="Готово">
            <CheckIcon className="icon icon--go" />
          </button>
        </div>
      </div>
    </GameShell>
  );
}
