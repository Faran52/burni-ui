import { zip } from 'es-toolkit';

export type CodeTokenKind
  = | 'keyword' | 'class' | 'property' | 'entity' | 'string' | 'sign' | 'comment' | 'plain';

export interface CodeToken {
  readonly kind: CodeTokenKind;
  readonly text: string;
}

export type CodeLineMark = 'highlighted' | 'added' | 'removed';

export interface TokenLine {
  readonly tokens: readonly CodeToken[];
  readonly mark: CodeLineMark | undefined;
}

// One-based, like the numbers in the gutter.
export interface LineMarks {
  readonly highlighted?: readonly number[] | undefined;
  readonly added?: readonly number[] | undefined;
  readonly removed?: readonly number[] | undefined;
}

interface Grammar {
  readonly keywords: ReadonlySet<string>;
  readonly constants?: ReadonlySet<string> | undefined;
  readonly lineComments?: readonly string[] | undefined;
  readonly blockComments?: boolean | undefined;
  readonly quotes?: string | undefined;
  // A word or a string followed by a colon is a key, as in JSON, YAML and a CSS declaration.
  readonly keys?: boolean | undefined;
  readonly variables?: boolean | undefined;
  // The first word of a shell command is what runs, so it takes the function colour.
  readonly commands?: boolean | undefined;
  readonly caseInsensitive?: boolean | undefined;
}

type GrammarName = keyof typeof GRAMMARS | 'diff' | 'plaintext';

interface Scanned {
  readonly kind: CodeTokenKind;
  readonly end: number;
}

const words = (list: string): ReadonlySet<string> => {
  const wordSet = new Set(list
    .trim()
    .split(/\s+/));

  return wordSet;
};

const NONE: ReadonlySet<string> = new Set();

const C_LIKE = {
  lineComments: ['//'],
  blockComments: true,
  quotes: '\'"`',
} as const;

const GRAMMARS = {
  typescript: {
    ...C_LIKE,
    keywords: words(`
      abstract as async await break case catch class const continue debugger declare default
      delete do else enum export extends finally for from function get if implements import in
      infer instanceof interface is keyof let namespace new of private protected public readonly
      return satisfies set static super switch this throw try type typeof var void while with
      yield
    `),
    constants: words('true false null undefined NaN Infinity'),
  },
  json: {
    keywords: NONE,
    constants: words('true false null'),
    lineComments: ['//'],
    blockComments: true,
    quotes: '"',
    keys: true,
  },
  shell: {
    keywords: words(`
      case coproc do done elif else esac export fi for function if in local readonly return select
      then time until while
    `),
    lineComments: ['#'],
    quotes: '\'"',
    variables: true,
    commands: true,
  },
  python: {
    keywords: words(`
      and as assert async await break class continue def del elif else except finally for from
      global if import in is lambda nonlocal not or pass raise return try while with yield
    `),
    constants: words('True False None'),
    lineComments: ['#'],
    quotes: '\'"',
  },
  yaml: {
    keywords: NONE,
    constants: words('true false null'),
    lineComments: ['#'],
    quotes: '\'"',
    keys: true,
  },
  css: {
    keywords: words('important'),
    blockComments: true,
    quotes: '\'"',
    keys: true,
  },
  sql: {
    keywords: words(`
      all alter and as asc between by case create default delete desc distinct drop else end
      exists foreign from group having in index inner insert into is join key left like limit not
      null offset on or order outer primary references right select set table then union update
      values when where with
    `),
    constants: words('true false'),
    lineComments: ['--'],
    blockComments: true,
    quotes: '\'"',
    caseInsensitive: true,
  },
  go: {
    ...C_LIKE,
    keywords: words(`
      break case chan const continue default defer else fallthrough for func go goto if import
      interface map package range return select struct switch type var
    `),
    constants: words('true false nil iota'),
  },
  rust: {
    ...C_LIKE,
    quotes: '"',
    keywords: words(`
      as async await break const continue crate dyn else enum extern fn for if impl in let loop
      match mod move mut pub ref return self Self static struct super trait type unsafe use where
      while
    `),
    constants: words('true false'),
  },
} as const satisfies Readonly<Record<string, Grammar>>;

const ALIASES: Readonly<Record<string, GrammarName>> = {
  ts: 'typescript',
  tsx: 'typescript',
  typescript: 'typescript',
  js: 'typescript',
  jsx: 'typescript',
  mjs: 'typescript',
  cjs: 'typescript',
  javascript: 'typescript',
  json: 'json',
  jsonc: 'json',
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  shell: 'shell',
  py: 'python',
  python: 'python',
  yml: 'yaml',
  yaml: 'yaml',
  css: 'css',
  sql: 'sql',
  go: 'go',
  golang: 'go',
  rs: 'rust',
  rust: 'rust',
  diff: 'diff',
  patch: 'diff',
};

const WORD = /[\p{L}\p{N}_$]/u;
const BLANK = /\s/;
const DIGIT = /\d/;

// `charAt` is empty past either end, and nothing matches that.
const tests = (pattern: RegExp) => {
  return (code: string, index: number): boolean => {
    const char = code.charAt(index);

    return pattern.test(char);
  };
};

const isWord = tests(WORD);
const isBlank = tests(BLANK);
const isDigit = tests(DIGIT);
const DIFF_META = /^(?:@@|diff |index |--- |\+\+\+ )/;
const COMMAND_AFTER = new Set([
  '&',
  '|',
  ';',
  '(',
  'if',
  'elif',
  'then',
  'else',
  'do',
  'while',
  'until',
]);

const lineStart = (code: string, before: number): boolean => {
  let index = before - 1;

  while (code[index] !== '\n' && isBlank(code, index)) {
    index -= 1;
  }

  return index < 0 || code[index] === '\n';
};

const nextSignificant = (code: string, from: number): string => {
  let index = from;

  while (code[index] !== '\n' && isBlank(code, index)) {
    index += 1;
  }

  return code.charAt(index);
};

const wordEnd = (code: string, from: number): number => {
  let end = from + 1;

  while (isWord(code, end)) {
    end += 1;
  }

  // A decimal point inside a number, so `3.14` is one figure rather than a property access.
  if (isDigit(code, from) && code[end] === '.' && isDigit(code, end + 1)) {
    return wordEnd(code, end + 1);
  }

  return end;
};

// Only a backtick may run past the line: an unclosed quote elsewhere is a Rust lifetime or a typo.
const stringEnd = (code: string, from: number): number => {
  const quote = code[from];
  let end = from + 1;

  while (end < code.length) {
    const char = code[end];

    if (char === '\\') {
      end += 2;
    }
    else if (char === quote) {
      return end + 1;
    }
    else if (char === '\n' && quote !== '`') {
      return end;
    }
    else {
      end += 1;
    }
  }

  return code.length;
};

const classify = (
  word: string,
  grammar: Grammar,
  previous: string,
  next: string,
  command: boolean,
): CodeTokenKind => {
  const key = grammar.caseInsensitive === true ? word.toLowerCase() : word;

  if (grammar.keywords.has(key)) {
    return 'keyword';
  }

  if (command) {
    return 'entity';
  }

  if (grammar.constants?.has(key) === true || /^\d/.test(word)) {
    return 'class';
  }

  if (previous === '.' || (grammar.keys === true && next === ':')) {
    return 'property';
  }

  if (next === '(') {
    return 'entity';
  }

  return /^\p{Lu}/u.test(word) ? 'class' : 'plain';
};

const commentEnd = (code: string, index: number, grammar: Grammar): number | undefined => {
  if (grammar.lineComments
    ?.some((marker) => {
      return code.startsWith(marker, index);
    }) === true) {
    const end = code.indexOf('\n', index);

    return end === -1 ? code.length : end;
  }

  if (grammar.blockComments === true && code.startsWith('/*', index)) {
    const close = code.indexOf('*/', index + 2);

    return close === -1 ? code.length : close + 2;
  }

  return undefined;
};

const blankEnd = (code: string, from: number): number => {
  let end = from + 1;

  while (isBlank(code, end)) {
    end += 1;
  }

  return end;
};

const scan = (
  code: string,
  index: number,
  grammar: Grammar,
  previous: string,
): Scanned => {
  const char = code.charAt(index);
  const comment = commentEnd(code, index, grammar);

  if (comment !== undefined) {
    const commentScan: Scanned = {
      kind: 'comment',
      end: comment,
    };

    return commentScan;
  }

  if (grammar.quotes?.includes(char) === true) {
    const end = stringEnd(code, index);

    const quoted: Scanned = {
      kind: grammar.keys === true && nextSignificant(code, end) === ':' ? 'property' : 'string',
      end,
    };

    return quoted;
  }

  if (BLANK.test(char)) {
    const blank: Scanned = {
      kind: 'plain',
      end: blankEnd(code, index),
    };

    return blank;
  }

  if (grammar.variables === true && char === '$' && isWord(code, index + 1)) {
    const property: Scanned = {
      kind: 'property',
      end: wordEnd(code, index + 1),
    };

    return property;
  }

  if (!WORD.test(char)) {
    const sign: Scanned = {
      kind: 'sign',
      end: index + 1,
    };

    return sign;
  }

  const end = wordEnd(code, index);
  const command = grammar.commands === true && (lineStart(code, index) || COMMAND_AFTER.has(previous));

  const wordKind = classify(code.slice(index, end), grammar, previous, nextSignificant(code, end), command);
  const word: Scanned = {
    kind: wordKind,
    end,
  };

  return word;
};

const tokenize = (code: string, grammar: Grammar): CodeToken[] => {
  const tokens: CodeToken[] = [];
  let previous = '';
  let index = 0;

  while (index < code.length) {
    const { kind, end } = scan(code, index, grammar, previous);
    const text = code.slice(index, end);

    tokens.push({
      kind,
      text,
    });

    if (text.trim() !== '') {
      previous = text;
    }

    index = end;
  }

  return tokens;
};

const splitLines = (tokens: readonly CodeToken[]): CodeToken[][] => {
  const lines: CodeToken[][] = [];
  let line: CodeToken[] = [];

  for (const token of tokens) {
    token.text
      .split('\n')
      .forEach((text, part) => {
        if (part > 0) {
          lines.push(line);
          line = [];
        }

        if (text !== '') {
          line.push({
            kind: token.kind,
            text,
          });
        }
      });
  }

  lines.push(line);

  return lines;
};

const wholeLines = (texts: readonly string[], quiet?: RegExp): CodeToken[][] => {
  return texts
    .map((text) => {
      const lineTokens: CodeToken[] = [{
        kind: quiet?.test(text) === true ? 'comment' : 'plain',
        text,
      }];

      return text === ''
        ? []
        : lineTokens;
    });
};

const linesOf = (source: string, texts: readonly string[], name: GrammarName): CodeToken[][] => {
  if (name === 'diff') {
    return wholeLines(texts, DIFF_META);
  }

  if (name === 'plaintext') {
    return wholeLines(texts);
  }

  const tokens = tokenize(source, GRAMMARS[name]);

  return splitLines(tokens);
};

const markOf = (
  number: number,
  text: string,
  marks: LineMarks,
  diff: boolean,
): CodeLineMark | undefined => {
  if (marks.added?.includes(number) === true || (diff && /^\+(?!\+\+ )/.test(text))) {
    return 'added';
  }

  if (marks.removed?.includes(number) === true || (diff && /^-(?!-- )/.test(text))) {
    return 'removed';
  }

  return marks.highlighted?.includes(number) === true ? 'highlighted' : undefined;
};

export const codeLines = (
  code: string,
  language: string | undefined,
  marks: LineMarks = {},
): readonly TokenLine[] => {
  const name = ALIASES[language?.toLowerCase() ?? ''] ?? 'plaintext';
  // The newline a file ends with is not a line anybody wrote.
  const source = code.endsWith('\n') ? code.slice(0, -1) : code;
  const texts = source.split('\n');

  const lines = linesOf(source, texts, name);

  return zip(lines, texts)
    .map(([tokens, text], index) => {
      const codeLine = {
        tokens,
        mark: markOf(index + 1, text, marks, name === 'diff'),
      };

      return codeLine;
    });
};
