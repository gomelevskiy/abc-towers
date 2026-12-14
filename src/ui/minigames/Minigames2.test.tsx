import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { GamesScreen } from './GamesScreen';
import { GAMES, MiniGameScreen } from './MiniGameScreen';
import { newPet } from '../../pet/pet';
import { PALETTE, blank, paint } from '../../minigames/coloring';
import { PAGE_IDS } from '../../minigames/coloringPages';
import { CROSS_LEVELS } from '../../minigames/crossing';
import { GALLERY_HINT, GALLERY_PAGE_SIZE } from './ColoringGame';

/** Серверный рендер (DOM-окружения в проекте нет): разметка экранов новых мини-игр. */
const noop = () => {};
const shell = { pet: newPet('mint'), xp: 50, parentHints: true, onExit: noop, onNext: noop, onSave: noop };
const count = (html: string, needle: string) => html.split(needle).length - 1;

describe('экран выбора мини-игр', () => {
  it('все девять игр доступны из коробки', () => {
    expect(GAMES).toEqual(['memory', 'shadows', 'odd', 'puzzle', 'coloring', 'crossing', 'maze', 'differences', 'reading']);
    const html = renderToStaticMarkup(<GamesScreen onOpen={noop} onHome={noop} />);
    expect(count(html, 'mg-menu__card')).toBe(GAMES.length);
    expect(html).toContain('aria-label="Раскраска"');
    expect(html).toContain('aria-label="Переправа"');
    expect(html).toContain('mg-art--coloring');
    expect(html).toContain('mg-art--crossing');
    expect(html).toContain('aria-label="Лабиринт"');
    expect(html).toContain('aria-label="Найди отличия"');
    expect(html).toContain('aria-label="Буквы и слоги"');
  });
});

describe('«Раскраска»', () => {
  it('начинается с первой страницы галереи; сохранённая раскраска видна', () => {
    const castle = paint(blank('castle'), 1, 7);
    const html = renderToStaticMarkup(<MiniGameScreen game="coloring" round={0} gallery={{ castle }} {...shell} />);
    expect(count(html, 'cl-gallery__item')).toBe(GALLERY_PAGE_SIZE);
    expect(html).toContain(`1 / ${Math.ceil(PAGE_IDS.length / GALLERY_PAGE_SIZE)}`);
    expect(html).toContain('Следующая страница');
    expect(html).toContain(GALLERY_HINT);
    expect(html).toContain(`fill="${PALETTE[7]}"`);
    // В галерее картинки не нажимаются по областям.
    expect(html).not.toContain('cl-region');
  });

  it('строка для взрослого — только при «Подсказках для взрослых»', () => {
    const html = renderToStaticMarkup(<MiniGameScreen game="coloring" round={0} gallery={undefined} {...shell} parentHints={false} />);
    expect(html).not.toContain(GALLERY_HINT);
  });
});

describe('«Переправа»', () => {
  it('уровень 1: волк и капуста на левом берегу, лодка с героем слева, 💡 и ▶', () => {
    const html = renderToStaticMarkup(<MiniGameScreen game="crossing" round={0} gallery={undefined} {...shell} />);
    expect(html).toContain(CROSS_LEVELS[0].hint);
    expect(count(html, 'cr-char')).toBe(2);
    expect(html).toContain('cr-boat cr-boat--L');
    expect(html).toContain('aria-label="Подсказка"');
    expect(html).toContain('cr-boat__cargo--empty');
    // Герой в лодке, а не в углу.
    expect(html).toContain('cr-hero');
    expect(html).not.toContain('mg__pony"');
  });

  it('классика на третьем раунде: трое, строка для взрослого из задания', () => {
    const html = renderToStaticMarkup(<MiniGameScreen game="crossing" round={2} gallery={undefined} {...shell} />);
    expect(count(html, 'cr-char')).toBe(3);
    expect(html).toContain('Нельзя оставлять волка с козой и козу с капустой без присмотра.');
    expect(html).not.toContain('cr-tip');
  });
});
