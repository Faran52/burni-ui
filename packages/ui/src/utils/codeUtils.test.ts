import {
  describe,
  expect,
  it,
} from 'vitest';

import { codeLines } from './codeUtils.ts';

import type { CodeToken, TokenLine } from './codeUtils.ts';

const kinds = (line: TokenLine | undefined): string[] => {
  return (line?.tokens ?? []).filter((token: CodeToken) => {
    return token.kind !== 'plain';
  }).map((token) => {
    return `${token.kind}:${token.text}`;
  });
};

describe('codeLines', () => {
  it('reads a line of TypeScript the way an editor colours it', () => {
    const [line] = codeLines('const tone = toneOf(state.kind, 3.5); // why', 'ts');

    expect(kinds(line)).toEqual([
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

    expect(kinds(lines[0])).toEqual(['comment:/* one']);
    expect(kinds(lines[1])).toEqual(['comment:two */']);
  });

  it('reads a shell script by its keywords, commands, variables, strings and comments', () => {
    const [line] = codeLines('if [ -n "$HOME" ]; then echo $USER; fi # done', 'bash');

    expect(kinds(line)).toContain('keyword:if');
    expect(kinds(line)).toContain('entity:echo');
    expect(kinds(line)).toContain('string:"$HOME"');
    expect(kinds(line)).toContain('property:$USER');
    expect(kinds(line)).toContain('keyword:fi');
    expect(kinds(line)).toContain('comment:# done');
  });

  it('keys a JSON object by the strings before its colons', () => {
    const [line] = codeLines('{"ready": true, "name": "x"}', 'json');

    expect(kinds(line)).toContain('property:"ready"');
    expect(kinds(line)).toContain('class:true');
    expect(kinds(line)).toContain('string:"x"');
  });

  it('marks the lines it was told, and a diff marks its own', () => {
    const marked = codeLines('a\nb\nc', 'ts', {
      highlighted: [1],
      added: [2],
      removed: [3],
    });
    const diff = codeLines('--- a\n+++ b\n@@ -1 +1 @@\n-old\n+new\n same', 'diff');

    expect(marked.map((line) => {
      return line.mark;
    })).toEqual(['highlighted', 'added', 'removed']);
    expect(diff.map((line) => {
      return line.mark;
    })).toEqual([undefined, undefined, undefined, 'removed', 'added', undefined]);
  });

  it('draws a language it does not know as plain text, one line per line written', () => {
    const lines = codeLines('if (a) {\n  b();\n}\n', 'brainfork');

    expect(lines).toHaveLength(3);
    expect(lines.flatMap((line) => {
      return kinds(line);
    })).toEqual([]);
  });
});
