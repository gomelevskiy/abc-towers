import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MeadowScreen } from './MeadowScreen';
import { RuleStrip } from './RuleStrip';
import { LEVELS } from '../content/levels';
import { newPet } from '../pet/pet';

/** Дымовой тест разметки района 13 (§4.12): без DOM, только первая отрисовка. */
const render = (id: string) =>
  renderToStaticMarkup(
    <MeadowScreen
      level={LEVELS.find((l) => l.id === id)!}
      hasNext
      parentHints
      pet={newPet('pink')}
      xp={10}
      onComplete={() => {}}
      onNext={() => {}}
      onReplay={() => {}}
      onMap={() => {}}
      onHome={() => {}}
    />,
  );
const count = (html: string, s: string) => html.split(s).length - 1;

describe('district 13 screen (§4.12)', () => {
  it('flower levels: water, a raised bridge and a flower on the field; the usual strip and keypad', () => {
    const html = render('d13-1');
    expect(html).toContain('mbridge__deck"');
    expect(html).not.toContain('mbridge__deck--down');
    expect(html).toContain('class="mflower"');
    expect(html).toContain('aria-label="Программа"');
    expect(count(html, 'btn btn--arrow')).toBe(4);
    expect(html).not.toContain('btn--gift');
  });

  it('two bridges of two colours on d13-2', () => {
    const html = render('d13-2');
    expect(count(html, 'mbridge__deck"')).toBe(2);
    expect(count(html, 'class="mflower"')).toBe(2);
  });

  it('stone levels: a stone and an empty pit', () => {
    const html = render('d13-4');
    expect(count(html, 'class="mstone"')).toBe(1);
    expect(html).toContain('mpit__hole');
  });

  it('rule levels: the rule strip with a start slot and one slot per colour, the start chosen; no arrow strip', () => {
    const one = render('d13-5');
    expect(count(one, 'rules__slot rules__slot--')).toBe(3);
    expect(one).toContain('rules__slot rules__slot--start rules__slot--chosen');
    expect(one).not.toContain('aria-label="Программа"');
    const two = render('d13-6');
    expect(count(two, 'rules__slot rules__slot--')).toBe(3);
    expect(count(two, 'rules__empty')).toBe(3);
  });

  it('the rule strip shows arrows, the running slot and the blamed slot', () => {
    const html = renderToStaticMarkup(
      <RuleStrip
        slots={['start', 'red', 'blue']}
        value={(s) => (s === 'start' ? 'right' : s === 'red' ? 'up' : null)}
        selected="blue"
        active="red"
        hinted={['start']}
        disabled={false}
        onSelect={() => {}}
      />,
    );
    expect(count(html, 'rules__empty')).toBe(1);
    expect(html).toContain('rules__slot--red strip__chip--active');
    expect(html).toContain('rules__slot--start strip__chip--hint');
    expect(html).toContain('rules__slot--blue rules__slot--chosen');
  });

  it('no text for the child besides the adult line', () => {
    for (const l of LEVELS.filter((x) => x.district === 13)) {
      const text = render(l.id)
        .replace(/<p class="level__hint"[^>]*>.*?<\/p>/, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      expect(text, l.id).toBe('');
    }
  });
});
