import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { WardrobeScreen, WARDROBE_HINT } from './WardrobeScreen';
import { GiftScreen } from './GiftScreen';
import { newPet } from '../pet/pet';
import { ITEMS } from '../pet/outfit';

const pet = { ...newPet('sky', 'dragon'), outfit: { boots: 'rubber' as const } };
const count = (html: string, cls: string) => (html.match(new RegExp(`class="[^"]*\\b${cls}\\b`, 'g')) ?? []).length;

describe('Гардероб (§7.3)', () => {
  const draw = (parentHints: boolean) =>
    renderToStaticMarkup(
      <WardrobeScreen pet={pet} xp={50} unlocked={['beanie', 'rubber', 'round']} parentHints={parentHints} onWear={() => {}} onHome={() => {}} />,
    );

  it('все 13 вещей на 4 полках; закрытые — с замочком и выключены', () => {
    const html = draw(true);
    expect(count(html, 'wardrobe__shelf')).toBe(4);
    expect(count(html, 'wardrobe__item')).toBe(ITEMS.length);
    expect(count(html, 'wardrobe__item--locked')).toBe(ITEMS.length - 3);
    expect(count(html, 'wardrobe__lock')).toBe(ITEMS.length - 3);
    expect((html.match(/disabled=""/g) ?? []).length).toBe(ITEMS.length - 3);
  });

  it('надетая вещь отмечена, на герое видна', () => {
    const html = draw(true);
    expect(count(html, 'wardrobe__item--on')).toBe(1);
    expect(html).toMatch(/aria-label="Резиновые сапожки" aria-pressed="true"|aria-pressed="true"[^>]*aria-label="Резиновые сапожки"/);
    expect(count(html, 'outfit--boot')).toBeGreaterThanOrEqual(4);
  });

  it('строка для взрослого — одна, по настройке, без имени героя', () => {
    expect(draw(true)).toContain(WARDROBE_HINT);
    expect(draw(false)).not.toContain(WARDROBE_HINT);
    expect(WARDROBE_HINT).not.toMatch(/единорог|дракон|пони/i);
  });
});

describe('Подарок (§7.3)', () => {
  it('коробка и вещь без текста; кнопки появляются после анимации', () => {
    const html = renderToStaticMarkup(<GiftScreen item="crown" pet={pet} xp={50} onWear={() => {}} onDone={() => {}} />);
    expect(count(html, 'gift__box')).toBe(1);
    expect(count(html, 'gift__item')).toBe(1);
    expect(html).not.toMatch(/<button/);
    // Видимого текста нет — только картинки.
    expect(html.replace(/<[^>]+>/g, '').trim()).toBe('');
  });
});
