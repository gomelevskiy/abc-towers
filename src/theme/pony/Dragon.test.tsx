import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Dragon } from './Dragon';
import { PET_PALETTE } from './palette';
import type { PonyMood, PonyStage } from './Pony';

const STAGES: PonyStage[] = ['foal', 'horn', 'wings', 'super'];
const MOODS: PonyMood[] = ['idle', 'happy', 'sad', 'win', 'sleepy', 'laugh', 'eat', 'no'];
const has = (html: string, cls: string) => new RegExp(`class="[^"]*\\b${cls}\\b`).test(html);

describe('Dragon: рендер всех этапов и настроений (§7.2)', () => {
  for (const stage of STAGES)
    for (const mood of MOODS)
      it(`${stage} / ${mood}`, () => {
        const html = renderToStaticMarkup(
          <svg>
            <Dragon size={100} colors={PET_PALETTE.sky} stage={stage} mood={mood} />
          </svg>,
        );
        expect(html).not.toMatch(/NaN|undefined/);
        expect(has(html, `pony--${mood}`)).toBe(true);
        expect(has(html, 'hero--dragon')).toBe(true);
        for (const cls of ['pony__head', 'pony__ear', 'pony__tail', 'pony__torso', 'pony__shadow']) expect(has(html, cls), cls).toBe(true);
        expect(has(html, 'pony__wing'), 'wings').toBe(stage === 'wings' || stage === 'super');
        expect(has(html, 'pony__glow'), 'glow').toBe(stage === 'super');
        // Глаза открыты в idle/happy/sad/win, закрыты дугами в остальных.
        expect(has(html, 'pony__eyes'), 'eyes').toBe(['idle', 'happy', 'sad', 'win'].includes(mood));
        expect(has(html, 'pony__tear')).toBe(mood === 'sad');
      });
});
