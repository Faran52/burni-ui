import { codeLines, type CodeToken } from './codeUtils.ts';

export interface DiffHunk {
  readonly file?: string | undefined;
  readonly oldStart: number;
  readonly newStart: number;
  // As a unified diff writes them: a space, a plus or a minus, and then the text.
  readonly lines: readonly string[];
}

export type DiffMark = 'added' | 'removed';

export interface DiffRow {
  readonly mark: DiffMark | undefined;
  readonly oldNumber: number | undefined;
  readonly newNumber: number | undefined;
  readonly tokens: readonly CodeToken[];
}

export interface DiffSection {
  readonly range: string;
  readonly rows: readonly DiffRow[];
}

export interface DiffFile {
  readonly file: string | undefined;
  readonly added: number;
  readonly removed: number;
  readonly sections: readonly DiffSection[];
}

const ADDED = '+';
const REMOVED = '-';
// Git's own remark, such as "\ No newline at end of file", which is a line of neither side.
const REMARK = '\\';

// Each side is coloured whole, so a comment or a string that runs over several lines stays one.
const sideOf = (
  lines: readonly string[],
  other: string,
  language: string | undefined,
): readonly (readonly CodeToken[])[] => {
  const text = lines
    .filter((line) => {
      return !line.startsWith(other) && !line.startsWith(REMARK);
    })
    .map((line) => {
      return `${line.slice(1)}\n`;
    })
    .join('');

  return codeLines(text, language)
    .map(({ tokens }) => {
      return tokens;
    });
};

const markOf = (line: string): DiffMark | undefined => {
  if (line.startsWith(ADDED)) {
    return 'added';
  }

  return line.startsWith(REMOVED) ? 'removed' : undefined;
};

const sectionOf = ({
  oldStart,
  newStart,
  lines,
}: DiffHunk, language: string | undefined): DiffSection => {
  const before = sideOf(lines, ADDED, language);
  const after = sideOf(lines, REMOVED, language);
  let oldNumber = oldStart;
  let newNumber = newStart;

  const rows = lines
    .map((line): DiffRow => {
      if (line.startsWith(REMARK)) {
        const remark: DiffRow = {
          mark: undefined,
          oldNumber: undefined,
          newNumber: undefined,
          tokens: [{
            kind: 'comment',
            text: line
              .slice(1)
              .trim(),
          }],
        };

        return remark;
      }

      const mark = markOf(line);
      const inOld = mark !== 'added';
      const inNew = mark !== 'removed';
      const side = inNew ? after : before;
      const at = inNew ? newNumber - newStart : oldNumber - oldStart;
      const tokens = side
        .slice(at, at + 1)
        .flat();

      const row: DiffRow = {
        mark,
        oldNumber: inOld ? oldNumber : undefined,
        newNumber: inNew ? newNumber : undefined,
        tokens,
      };

      oldNumber += Number(inOld);
      newNumber += Number(inNew);

      return row;
    });

  const oldRange = `-${String(oldStart)},${String(oldNumber - oldStart)}`;
  const newRange = `+${String(newStart)},${String(newNumber - newStart)}`;

  const section: DiffSection = {
    range: `@@ ${oldRange} ${newRange} @@`,
    rows,
  };

  return section;
};

const countOf = (hunks: readonly DiffHunk[], sign: string): number => {
  const changed = hunks
    .flatMap(({ lines }) => {
      return lines;
    })
    .filter((line) => {
      return line.startsWith(sign);
    });

  return changed.length;
};

const extensionOf = (file: string | undefined): string | undefined => {
  return file
    ?.split('.')
    .at(-1);
};

export const diffFiles = (hunks: readonly DiffHunk[], language?: string): readonly DiffFile[] => {
  const byFile = Map.groupBy(hunks, ({ file }) => {
    return file;
  });

  const files = [...byFile];

  return files
    .map(([file, own]) => {
      const diffFile: DiffFile = {
        file,
        added: countOf(own, ADDED),
        removed: countOf(own, REMOVED),
        sections: own
          .map((hunk) => {
            return sectionOf(hunk, language ?? extensionOf(file));
          }),
      };

      return diffFile;
    });
};
