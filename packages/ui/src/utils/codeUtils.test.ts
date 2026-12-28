import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  codeLines,
  type CodeToken,
  type TokenLine,
} from './codeUtils.ts';

const kinds = (line: TokenLine | undefined): string[] => {
  return (line?.tokens ?? [])
    .filter((token: CodeToken) => {
      return token.kind !== 'plain';
    })
    .map((token) => {
      return `${token.kind}:${token.text}`;
    });
};

describe('codeLines', () => {
  it('reads a line of TypeScript the way an editor colours it', () => {
    const [line] = codeLines('const tone = toneOf(state.kind, 3.5); // why', 'ts');

    const lineKinds = kinds(line);

    expect(lineKinds).toEqual([
      'keyword:const',
      'sign:=',
      'entity:toneOf',
      'sign:(',
      'sign:.',
      'property:kind',
      'sign:,',
      'class:3.5',
      'sign:)',
      'sign:;',
      'comment:// why',
    ]);
  });

  it('carries a block comment across the lines it spans', () => {
    const lines = codeLines('/* one\ntwo */ x', 'js');

    const lineKinds = kinds(lines[0]);

    expect(lineKinds).toEqual(['comment:/* one']);

    const nextLineKinds = kinds(lines[1]);

    expect(nextLineKinds).toEqual(['comment:two */']);
  });

  it('reads a shell script by its keywords, commands, variables, strings and comments', () => {
    const [line] = codeLines('if [ -n "$HOME" ]; then echo $USER; fi # done', 'bash');

    const lineKinds = kinds(line);

    expect(lineKinds).toContain('keyword:if');
    expect(lineKinds).toContain('entity:echo');
    expect(lineKinds).toContain('string:"$HOME"');
    expect(lineKinds).toContain('property:$USER');
    expect(lineKinds).toContain('keyword:fi');
    expect(lineKinds).toContain('comment:# done');
  });

  it('keys a JSON object by the strings before its colons', () => {
    const [line] = codeLines('{"ready": true, "name": "x"}', 'json');

    const lineKinds = kinds(line);

    expect(lineKinds).toContain('property:"ready"');
    expect(lineKinds).toContain('class:true');
    expect(lineKinds).toContain('string:"x"');
  });

  it('marks the lines it was told, and a diff marks its own', () => {
    const marked = codeLines('a\nb\nc', 'ts', {
      highlighted: [1],
      added: [2],
      removed: [3],
    });
    const diff = codeLines('--- a\n+++ b\n@@ -1 +1 @@\n-old\n+new\n same', 'diff');

    const markedList = marked
      .map((line) => {
        return line.mark;
      });

    expect(markedList).toEqual([
      'highlighted',
      'added',
      'removed',
    ]);

    const diffList = diff
      .map((line) => {
        return line.mark;
      });

    expect(diffList).toEqual([
      undefined,
      undefined,
      undefined,
      'removed',
      'added',
      undefined,
    ]);
  });

  it('draws a language it does not know as plain text, one line per line written', () => {
    const lines = codeLines('if (a) {\n  b();\n}\n', 'brainfork');

    expect(lines).toHaveLength(3);

    const lineKinds = lines
      .flatMap((line) => {
        return kinds(line);
      });

    expect(lineKinds).toEqual([]);
  });
});
