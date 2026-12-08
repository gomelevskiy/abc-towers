import type { Cell, Dir, Level } from '../../core/types';
import { pathCells } from '../../core/path';
import { validLength } from '../../core/fix';
import { editorDirs, firstBlockedRepeatStep, MAX_MAIN, type EditAction, type EditorState } from '../../core/editor';

/** Звёздочка удара: клетка конца дорожки и сторона, в которую пони не пустило (null — без стороны, в центре). */
export interface Impact {
  cell: Cell;
  dir: Dir | null;
}

function endOf(level: Level, dirs: readonly Dir[]): Cell {
  const cells = pathCells(level, dirs);
  return cells[cells.length - 1];
}

/**
 * Где вспыхивает звёздочка удара, когда редактор отклонил действие или обрезал хвост дорожки.
 * before — состояние редактора до действия.
 */
export function impactOf(level: Level, before: EditorState, action: EditAction): Impact {
  const dirs = editorDirs(before);
  const valid = dirs.slice(0, validLength(level, dirs));
  if (action.type === 'dir' && before.selected !== null) {
    // «Почини дорожку»: замена обрезала хвост — удар там, где пони теперь упирается.
    const next = [...dirs.slice(0, before.selected), action.dir, ...dirs.slice(before.selected + 1)];
    const ok = validLength(level, next);
    return { cell: endOf(level, next.slice(0, ok)), dir: next[ok] ?? null };
  }
  if (action.type === 'dir') return { cell: endOf(level, valid), dir: action.dir };
  const last = before.blocks[before.blocks.length - 1];
  if (action.type === 'times' && before.open && last?.kind === 'repeat') {
    const blocked = firstBlockedRepeatStep(level, valid, last.pattern, action.times);
    if (blocked) return { cell: endOf(level, blocked.path), dir: blocked.dir };
  }
  return { cell: endOf(level, valid), dir: null };
}

/**
 * Вспыхивает ли звёздочка удара при отказе (иначе только трясётся кнопка). Не вспыхивает: тап по ленте, выбор ленты,
 * ⟲ и 🗑; «волшебная коробка» (§4.11) — стрелка в коробку (полна или узор пересекает себя) и полная главная лента:
 * там нет стены у конца дорожки.
 */
export function showsImpact(level: Level, before: EditorState, action: EditAction): boolean {
  if (action.type === 'select' || action.type === 'target' || action.type === 'undo' || action.type === 'clear') return false;
  if (!level.box) return true;
  if (action.type === 'dir' && before.target === 'box') return false;
  if ((action.type === 'dir' || action.type === 'gift') && before.blocks.length >= MAX_MAIN) return false;
  return true;
}
