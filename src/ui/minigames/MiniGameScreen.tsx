import { useState } from 'react';
import { ColoringGame, type ColoringProps } from './ColoringGame';
import { CrossingGame } from './CrossingGame';
import type { ShellProps } from './GameShell';
import { MazeGame } from './MazeGame';
import { DifferencesGame } from './DifferencesGame';
import { ReadingGame } from './ReadingGame';
import { MemoryGame } from './MemoryGame';
import { OddOneGame } from './OddOneGame';
import { PuzzleGame } from './PuzzleGame';
import { ShadowGame } from './ShadowGame';

export const GAMES = ['memory', 'shadows', 'odd', 'puzzle', 'coloring', 'crossing', 'maze', 'differences', 'reading'] as const;
export type GameId = (typeof GAMES)[number];

/** round и onNext — из App: переход на следующий раунд идёт через navigate и проверяет таймер сессии. */
type Props = ShellProps & ColoringProps & { game: GameId; round: number };

export interface RoundProps extends ShellProps {
  /** Номер раунда с нуля: мемори и пазл усложняются по нему. */
  round: number;
  /** Случайное число [0, 1), выбранное один раз за заход в игру: с какого замка начинается пазл. */
  start: number;
}

/** Мини-игра: каждый раунд — новый экземпляр игры (key). Сохраняется только галерея «Раскраски». */
export function MiniGameScreen({ game, round, gallery, onSave, ...shell }: Props) {
  const [start] = useState(() => Math.random());
  const props: RoundProps = { ...shell, round, start };
  switch (game) {
    case 'memory':
      return <MemoryGame key={round} {...props} />;
    case 'shadows':
      return <ShadowGame key={round} {...props} />;
    case 'odd':
      return <OddOneGame key={round} {...props} />;
    case 'puzzle':
      return <PuzzleGame key={round} {...props} />;
    case 'coloring':
      return <ColoringGame key={round} {...props} gallery={gallery} onSave={onSave} />;
    case 'crossing':
      return <CrossingGame key={round} {...props} />;
    case 'maze':
      return <MazeGame key={round} {...props} />;
    case 'differences':
      return <DifferencesGame key={round} {...props} />;
    case 'reading':
      return <ReadingGame key={round} {...props} />;
  }
}
