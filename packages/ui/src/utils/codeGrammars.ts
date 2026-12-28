export interface Grammar {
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

export type GrammarName = keyof typeof GRAMMARS | 'diff' | 'plaintext';

const words = (list: string): ReadonlySet<string> => {
  const wordSet = new Set(list
    .trim()
    .split(/\s+/));

  return wordSet;
};

export const NONE: ReadonlySet<string> = new Set();

const C_LIKE = {
  lineComments: ['//'],
  blockComments: true,
  quotes: '\'"`',
} as const;

export const GRAMMARS = {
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

export const ALIASES: Readonly<Record<string, GrammarName>> = {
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
