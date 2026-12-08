import type { ComponentType } from 'react';
import { backgroundOf } from '../../theme/pony/backgrounds';
import { CASTLE_CROP, pieceStyle } from '../../minigames/puzzle';
import { HomeIcon, STAR_PATH } from '../icons';
import type { GameId } from './MiniGameScreen';
import { MiniPicture } from './MiniPicture';
import { ColoringPicture } from './ColoringPicture';
import { PALETTE } from '../../minigames/coloring';
import { BoatHull, CrossingCharacter } from '../../theme/pony/CrossingArt';

interface Props {
  onOpen(game: GameId): void;
  onHome(): void;
}

function MemoryArt() {
  return (
    <span className="mg-art mg-art--memory">
      <span className="mg-art__back">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d={STAR_PATH} fill="#fde68a" stroke="#fff" strokeWidth={2} />
        </svg>
      </span>
      <span className="mg-art__face">
        <MiniPicture id="cat" />
      </span>
    </span>
  );
}

function ShadowArt() {
  return (
    <span className="mg-art mg-art--shadow">
      <MiniPicture id="duck" className="mg-pic mg-art__sil" />
      <MiniPicture id="duck" className="mg-pic mg-art__color" />
    </span>
  );
}

function OddArt() {
  return (
    <span className="mg-art mg-art--odd">
      {(['watermelon', 'cheese', 'cat', 'cake'] as const).map((id) => (
        <MiniPicture key={id} id={id} />
      ))}
    </span>
  );
}

function PuzzleArt() {
  const image = backgroundOf(1);
  return (
    <span className="mg-art mg-art--puzzle">
      {[0, 1, 2, 3].map((p) => (
        <span key={p} className="mg-art__piece" style={{ backgroundImage: `url("${image}")`, ...pieceStyle(p, 2, 2, CASTLE_CROP) }} />
      ))}
    </span>
  );
}

/** Цветок раскрашен наполовину, рядом — кружки палитры. */
const FLOWER_ART = [6, 3, 5, 4, 4, 9, 0, 9, 0, 9, 0, 3, 2, 0];

function ColoringArt() {
  return (
    <span className="mg-art mg-art--coloring">
      <ColoringPicture page="flower" colors={FLOWER_ART} className="mg-art__page" />
      <span className="mg-art__dots">
        {[1, 3, 7].map((c) => (
          <span key={c} className="mg-art__dot" style={{ background: PALETTE[c] }} />
        ))}
      </span>
    </span>
  );
}

function CrossingArtCard() {
  return (
    <span className="mg-art mg-art--crossing">
      <span className="mg-art__river" />
      <span className="mg-art__boat">
        <CrossingCharacter who="goat" className="mg-art__goat" />
        <BoatHull className="mg-art__hull" />
      </span>
      <CrossingCharacter who="cabbage" className="mg-art__cabbage" />
      <CrossingCharacter who="wolf" className="mg-art__wolf" />
    </span>
  );
}

function MazeArt() {
  return (
    <span className="practice-art practice-art--maze" aria-hidden="true">
      <span>🦄</span><span>●</span><span />
      <span /><span>●</span><span>🏰</span>
    </span>
  );
}

function DifferencesArt() {
  return (
    <span className="practice-art practice-art--differences" aria-hidden="true">
      <span><MiniPicture id="cloud" /><MiniPicture id="duck" /></span>
      <span><MiniPicture id="sun" /><MiniPicture id="duck" /></span>
    </span>
  );
}

function ReadingArt() {
  return (
    <span className="practice-art practice-art--reading" aria-hidden="true">
      <MiniPicture id="moon" />
      <span>ЛУ</span><span>НА</span>
    </span>
  );
}

const CARDS: { game: GameId; label: string; Art: ComponentType }[] = [
  { game: 'memory', label: 'Пары', Art: MemoryArt },
  { game: 'shadows', label: 'Тени', Art: ShadowArt },
  { game: 'odd', label: 'Что лишнее', Art: OddArt },
  { game: 'puzzle', label: 'Пазл', Art: PuzzleArt },
  { game: 'coloring', label: 'Раскраска', Art: ColoringArt },
  { game: 'crossing', label: 'Переправа', Art: CrossingArtCard },
  { game: 'maze', label: 'Лабиринт', Art: MazeArt },
  { game: 'differences', label: 'Найди отличия', Art: DifferencesArt },
  { game: 'reading', label: 'Буквы и слоги', Art: ReadingArt },
];

/** Все мини-игры доступны из домика. */
export function GamesScreen({ onOpen, onHome }: Props) {
  return (
    <div className="mg mg--menu">
      <header className="mg__top">
        <button className="btn btn--round" onClick={onHome} aria-label="Домик">
          <HomeIcon />
        </button>
      </header>
      <main className="mg-menu">
        {CARDS.map(({ game, label, Art }) => (
          <button key={game} className="btn mg-menu__card" onClick={() => onOpen(game)} aria-label={label}>
            <Art />
          </button>
        ))}
      </main>
    </div>
  );
}
