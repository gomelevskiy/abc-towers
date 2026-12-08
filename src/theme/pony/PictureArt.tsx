import type { ReactNode } from 'react';

/**
 * Картинки азбуки в общем стиле: мягкая сливовая обводка под заливкой у всех фигур без своей обводки
 * (paint-order: stroke — линия ложится снаружи и не съедает детали).
 */
export function PictureArt({ children }: { children: ReactNode }) {
  return (
    <g className="pic" stroke="#8a6aa8" strokeWidth={3} strokeLinejoin="round" style={{ paintOrder: 'stroke' }}>
      {children}
    </g>
  );
}
