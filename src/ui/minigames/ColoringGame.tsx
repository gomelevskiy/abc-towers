import { useRef, useState } from 'react';
import { COLORING_HINT, ERASER, PALETTE, colorsOf, isBlank, paint, type Coloring } from '../../minigames/coloring';
import { PAGE_IDS, pageName, type PageId } from '../../minigames/coloringPages';
import { CheckIcon, EraserIcon, TurnIcon } from '../icons';
import { ColoringPicture } from './ColoringPicture';
import { GameShell, type ShellProps } from './GameShell';
import type { RoundProps } from './MiniGameScreen';
import { useGameFx } from './useGameFx';

export const GALLERY_PAGE_SIZE = 8;
const ALBUM_PAGES = Math.ceil(PAGE_IDS.length / GALLERY_PAGE_SIZE);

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
  const [albumPage, setAlbumPage] = useState(0);

  if (page) {
    return <ColoringEditor {...shell} key={page} page={page} colorsAtStart={colorsOf(gallery, page)}
      onSave={onSave} onBackToGallery={() => setPage(null)} />;
  }

  const first = albumPage * GALLERY_PAGE_SIZE;
  const visible = PAGE_IDS.slice(first, first + GALLERY_PAGE_SIZE);
  return (
    <GameShell {...shell} hint={GALLERY_HINT} mood="idle" won={false}>
      <div className="cl-album">
        <div className="cl-gallery">
          {visible.map((id) => (
            <button key={id} className="btn cl-gallery__item" onClick={() => setPage(id)} aria-label={pageName(id)}>
              <ColoringPicture page={id} colors={colorsOf(gallery, id)} />
            </button>
          ))}
        </div>
        <nav className="cl-album__nav" aria-label="Страницы галереи">
          <button className="btn btn--round cl-album__arrow" disabled={albumPage === 0}
            onClick={() => setAlbumPage((value) => Math.max(0, value - 1))} aria-label="Предыдущая страница">
            <TurnIcon dir="left" />
          </button>
          <span role="status">{albumPage + 1} / {ALBUM_PAGES}</span>
          <button className="btn btn--round cl-album__arrow" disabled={albumPage === ALBUM_PAGES - 1}
            onClick={() => setAlbumPage((value) => Math.min(ALBUM_PAGES - 1, value + 1))} aria-label="Следующая страница">
            <TurnIcon dir="right" />
          </button>
        </nav>
      </div>
    </GameShell>
  );
}

interface EditorProps extends ShellProps {
  page: PageId;
  colorsAtStart: number[];
  onSave: ColoringProps['onSave'];
  onBackToGallery(): void;
}

function ColoringEditor({ page, colorsAtStart, onSave, onBackToGallery, ...shell }: EditorProps) {
  const [colors, setColors] = useState(colorsAtStart);
  /** Текущая раскраска без ожидания рендера: быстрые тапы подряд не теряют заливку. */
  const live = useRef(colorsAtStart);
  const [finished, setFinished] = useState(false);
  const [color, setColor] = useState(1);
  const [pop, setPop] = useState<{ region: number; n: number } | null>(null);
  const fx = useGameFx();

  /** Каждая заливка сразу в сохранении: перезагрузка и закрытие вкладки начатое не теряют. */
  function fill(region: number) {
    if (finished || fx.won) return;
    const next = paint(live.current, region, color);
    if (next === live.current) return;
    live.current = next;
    setColors(next);
    onSave(page, next);
    setPop((p) => ({ region, n: (p?.n ?? 0) + 1 }));
  }

  /** «Готово» — только праздник: раскраска уже в сохранении. */
  function done() {
    if (finished || fx.won || isBlank(live.current)) return;
    setFinished(true);
    fx.cheer();
    fx.win();
  }

  return (
    <GameShell
      {...shell}
      onBackToGallery={onBackToGallery}
      onNext={onBackToGallery}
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
