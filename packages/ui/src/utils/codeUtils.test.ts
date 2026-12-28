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

const LANGUAGES = [
  'ts',
  'sh',
  'yaml',
  'css',
  'json',
];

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

    const secondLineKinds = kinds(lines[1]);

    expect(secondLineKinds).toEqual(['comment:two */']);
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

  it('keeps an escaped quote inside its string', () => {
    const [line] = codeLines(String.raw`say('it\'s') + 1`, 'ts');
    const lineKinds = kinds(line);

    expect(lineKinds).toContain(String.raw`string:'it\'s'`);
    expect(lineKinds).toContain('class:1');
  });

  it('ends an unclosed quote with its line, and carries an unclosed backtick to the end', () => {
    const quoted = codeLines("a = 'open\nconst b", 'ts');
    const quotedKinds = quoted.map(kinds);

    expect(quotedKinds[0]).toContain("string:'open");
    expect(quotedKinds[1]).toEqual(['keyword:const']);

    const template = codeLines('a = `open\nconst b', 'ts');
    const templateKinds = template.map(kinds);

    expect(templateKinds[1]).toEqual(['string:const b']);
  });

  it('carries an unclosed block comment to the end', () => {
    const lines = codeLines('/* one\nconst two', 'ts');
    const lineKinds = lines.map(kinds);

    expect(lineKinds[1]).toEqual(['comment:const two']);
  });

  it('knows an SQL keyword in either case', () => {
    const [line] = codeLines('SELECT id from runs', 'sql');
    const lineKinds = kinds(line);

    expect(lineKinds).toContain('keyword:SELECT');
    expect(lineKinds).toContain('keyword:from');
  });

  it('reads a bare YAML key as a property and its value as plain', () => {
    const [line] = codeLines('name: build', 'yaml');
    const lineKinds = kinds(line);

    expect(lineKinds).toContain('property:name');
    expect(lineKinds).not.toContain('property:build');
  });

  it.each([
    ['nothing', ''],
    ['a number and its point', '3.'],
    ['a word', 'const'],
    ['a dollar', '$'],
    ['a blank', 'x '],
    ['an escape', '"\\\\'],
  ])('reads code that stops at %s without losing any of it', (_, source) => {
    for (const language of LANGUAGES) {
      const text = codeLines(source, language)
        .flatMap((line) => {
          return line.tokens;
        })
        .map((token) => {
          return token.text;
        })
        .join('');

      expect(text, language).toBe(source);
    }
  });

  it.each([
    [
      'an indented command on a later line',
      'sh',
      'echo a\n  ls b',
      ['entity:echo', 'entity:ls'],
    ],
    [
      'an indented command on the first line',
      'sh',
      '  ls b',
      ['entity:ls'],
    ],
    [
      'only the first word of a line as its command',
      'sh',
      'x ls',
      ['entity:x'],
    ],
    [
      'a variable at the head of a line',
      'sh',
      '$HOME',
      ['property:$HOME'],
    ],
    [
      'a dollar that is no variable outside a shell',
      'ts',
      '$el',
      [],
    ],
    [
      'a call with a space before its bracket',
      'ts',
      'f (x)',
      [
        'entity:f',
        'sign:(',
        'sign:)',
      ],
    ],
    [
      'a bracket on the next line as no call',
      'ts',
      'f\n(x)',
      ['sign:(', 'sign:)'],
    ],
    [
      'a digit in a name as part of the name',
      'ts',
      'v1.5',
      ['sign:.', 'class:5'],
    ],
    [
      'a method of a number',
      'ts',
      '3.toFixed',
      [
        'class:3',
        'sign:.',
        'property:toFixed',
      ],
    ],
    [
      'a capital as a class, not as the keyword it resembles',
      'ts',
      'Const',
      ['class:Const'],
    ],
    [
      'a word before a colon as no key',
      'ts',
      'a ? b : c',
      ['sign:?', 'sign::'],
    ],
    [
      'a string before a colon as no key',
      'ts',
      "a ? 'b' : c",
      [
        'sign:?',
        "string:'b'",
        'sign::',
      ],
    ],
    [
      'a comment to the end of its own line',
      'ts',
      '// a\nconst',
      ['comment:// a', 'keyword:const'],
    ],
    [
      'a comment that opens on a slash',
      'ts',
      '/*/ a */ const',
      ['comment:/*/ a */', 'keyword:const'],
    ],
    [
      'no block comment in a shell',
      'sh',
      'ls /*',
      [
        'entity:ls',
        'sign:/',
        'sign:*',
      ],
    ],
    [
      'a block comment in CSS',
      'css',
      '/* a */',
      ['comment:/* a */'],
    ],
    [
      'a key in CSS',
      'css',
      'color: red',
      ['property:color', 'sign::'],
    ],
    [
      'a block comment in SQL',
      'sql',
      '/* a */',
      ['comment:/* a */'],
    ],
    [
      'a block comment in JSON',
      'json',
      '/* a */',
      ['comment:/* a */'],
    ],
    [
      'the file lines of a diff as asides',
      'diff',
      '--- a\n+b',
      ['comment:--- a'],
    ],
  ])('reads %s', (_, language, source, expected) => {
    const lineKinds = codeLines(source, language).flatMap(kinds);

    expect(lineKinds).toEqual(expected);
  });

  it('holds nothing in an empty line of a language it does not colour', () => {
    const [, blank] = codeLines('a\n\nb', 'text');

    expect(blank?.tokens).toEqual([]);
  });

  it('marks no line of code for the sign it starts with', () => {
    const marks = codeLines('+a\n-b', 'ts')
      .map((line) => {
        return line.mark;
      });

    expect(marks).toEqual([undefined, undefined]);
  });
});
