import { describe, expect, test } from 'vitest';

import type { BookDoc, SectionItem } from '@/libs/document';
import { setChapterStartSide } from '@/utils/spread';

const makeBook = (dir: string, spreads: SectionItem['pageSpread'][]): BookDoc =>
  ({
    dir,
    sections: spreads.map((pageSpread, i) => ({ id: `s${i}`, pageSpread })),
  }) as unknown as BookDoc;

const spreadsOf = (sections: SectionItem[]) => sections.map((s) => s.pageSpread);

describe('setChapterStartSide', () => {
  test('starts every chapter without its own side on the left page', () => {
    const book = makeBook('ltr', [undefined, '', 'right']);
    setChapterStartSide(book, true);
    expect(spreadsOf(book.sections)).toEqual(['left', 'left', 'right']);
  });

  test('uses the right page, the first one, in a right-to-left book', () => {
    const book = makeBook('rtl', [undefined, 'center']);
    setChapterStartSide(book, true);
    expect(spreadsOf(book.sections)).toEqual(['right', 'center']);
  });

  test("turning it off restores only the chapters it changed, keeping the book's own sides", () => {
    const book = makeBook('ltr', [undefined, 'left', '']);
    setChapterStartSide(book, true);
    setChapterStartSide(book, false);
    expect(spreadsOf(book.sections)).toEqual([undefined, 'left', '']);
  });

  test("updates the renderer's copies of chapters split into chunks", () => {
    const book = makeBook('ltr', [undefined, 'right']);
    const [first, second] = book.sections as [SectionItem, SectionItem];
    const chunks = [{ ...first }, { ...first }, { ...second }];
    setChapterStartSide(book, true, chunks);
    expect(spreadsOf(chunks)).toEqual(['left', 'left', 'right']);
    setChapterStartSide(book, false, chunks);
    expect(spreadsOf(chunks)).toEqual([undefined, undefined, 'right']);
  });

  test('leaves fixed-layout books alone', () => {
    const book = makeBook('ltr', [undefined]);
    book.rendition = { layout: 'pre-paginated' } as BookDoc['rendition'];
    setChapterStartSide(book, true);
    expect(spreadsOf(book.sections)).toEqual([undefined]);
  });
});
