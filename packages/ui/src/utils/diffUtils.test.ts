import {
  describe,
  expect,
  it,
} from 'vitest';

import { diffFiles, type DiffHunk } from './diffUtils.ts';

const HUNK: DiffHunk = {
  file: 'src/total.ts',
  oldStart: 8,
  newStart: 10,
  lines: [
    ' const a = 1;',
    '-return a;',
    '+const b = 2;',
    '+return b;',
    ' ',
  ],
};

const rowsOf = (hunk: DiffHunk, language?: string) => {
  return diffFiles([hunk], language)
    .flatMap(({ sections }) => {
      return sections;
    })
    .flatMap(({ rows }) => {
      return rows;
    });
};

const textsOf = (hunk: DiffHunk): string[] => {
  return rowsOf(hunk)
    .map(({ tokens }) => {
      return tokens
        .map(({ text }) => {
          return text;
        })
        .join('');
    });
};

const kindsOf = (hunk: DiffHunk, language?: string): string[][] => {
  return rowsOf(hunk, language)
    .map(({ tokens }) => {
      return tokens
        .map(({ kind }) => {
          return kind;
        });
    });
};

describe('diffFiles', () => {
  it('numbers each side by its own lines', () => {
    const numbers = rowsOf(HUNK)
      .map(({
        mark,
        oldNumber,
        newNumber,
      }) => {
        const row = [
          mark,
          oldNumber,
          newNumber,
        ];

        return row;
      });

    expect(numbers).toEqual([
      [
        undefined,
        8,
        10,
      ],
      [
        'removed',
        9,
        undefined,
      ],
      [
        'added',
        undefined,
        11,
      ],
      [
        'added',
        undefined,
        12,
      ],
      [
        undefined,
        10,
        13,
      ],
    ]);
  });

  it('keeps every line as it was written, less its sign', () => {
    const texts = textsOf(HUNK);

    expect(texts).toEqual([
      'const a = 1;',
      'return a;',
      'const b = 2;',
      'return b;',
      '',
    ]);
  });

  it('says where each hunk is, counted from its lines', () => {
    const [file] = diffFiles([HUNK]);

    expect(file?.sections[0]?.range).toBe('@@ -8,3 +10,4 @@');
  });

  it('gathers the hunks of a file, and counts what changed in it', () => {
    const other: DiffHunk = {
      ...HUNK,
      file: 'README.md',
      lines: ['+one'],
    };
    const files = diffFiles([
      HUNK,
      other,
      HUNK,
    ])
      .map(({
        file,
        added,
        removed,
        sections,
      }) => {
        const summary = [
          file,
          added,
          removed,
          sections.length,
        ];

        return summary;
      });

    expect(files).toEqual([
      [
        'src/total.ts',
        4,
        2,
        2,
      ],
      [
        'README.md',
        1,
        0,
        1,
      ],
    ]);
  });

  it('colours by the name of the file, unless it is told the language', () => {
    const line: DiffHunk = {
      file: 'a.ts',
      oldStart: 1,
      newStart: 1,
      lines: ['+return'],
    };
    const unnamed: DiffHunk = {
      ...line,
      file: undefined,
    };

    const named = kindsOf(line);
    const told = kindsOf(line, 'text');
    const plain = kindsOf(unnamed);

    expect(named).toEqual([['keyword']]);
    expect(told).toEqual([['plain']]);
    expect(plain).toEqual([['plain']]);
  });

  it('keeps a comment over several lines one comment, on the side it is on', () => {
    const kinds = kindsOf({
      file: 'a.ts',
      oldStart: 1,
      newStart: 1,
      lines: [
        '-/* old',
        '+return',
        '-return */',
      ],
    });

    expect(kinds).toEqual([
      ['comment'],
      ['keyword'],
      ['comment'],
    ]);
  });

  it('counts a remark of git as a line of neither side', () => {
    const rows = rowsOf({
      oldStart: 1,
      newStart: 1,
      lines: [
        '-a',
        '\\ No newline at end of file',
        '+b',
      ],
    });

    expect(rows[1]).toEqual({
      mark: undefined,
      oldNumber: undefined,
      newNumber: undefined,
      tokens: [{
        kind: 'comment',
        text: 'No newline at end of file',
      }],
    });

    expect(rows[2]?.newNumber).toBe(1);
  });
});
