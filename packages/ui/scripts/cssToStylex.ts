/**
 * Translates the component stylesheets into StyleX, and reports honestly on what would not go.
 *
 * WHY THIS SPLITS ITS OUTPUT. StyleX is atomic: one class per declaration, applied to the element
 * being styled. It expresses pseudo-classes, pseudo-elements and media queries, and it expresses
 * nothing else. It has no descendant combinators, no arbitrary attribute selectors, no selector
 * lists spanning two base classes, no `:has()`, and no `@property`. A translator cannot emit what
 * the target language lacks, so every rule lands in one of two places:
 *
 *   <Name>.stylex.ts      what StyleX can express
 *   <Name>.residual.css   what it cannot, shipped as plain CSS alongside
 *
 * The residual is the honest measure of the gap. It is expected to be large at first: the kit's
 * state model is attribute-driven, the flat tier works by redefining tokens on an ancestor, and
 * the shared option row is a selector list by design. Shrinking it is a restructuring job per
 * component, not something this script can do.
 *
 * Run `pnpm --filter @linteljs/ui stylex` and read the coverage table before deciding whether a
 * component is worth restructuring.
 */
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import {
  basename,
  dirname,
  join,
} from 'node:path';

interface Rule {
  readonly selector: string;
  readonly body: string;
}

interface Split {
  readonly base: string;
  readonly variant: string;
  readonly rule: Rule;
}

type Verdict
  = | { readonly kind: 'stylex';
    readonly split: Split; }
    | { readonly kind: 'residual';
      readonly reason: string; };

interface Report {
  readonly file: string;
  readonly total: number;
  readonly translated: number;
  readonly reasons: ReadonlyMap<string, number>;
}

const SRC = join(import.meta.dirname, '..', 'src', 'components');

const camel = (name: string): string => {
  return name.replace(/-([a-z])/g, (_, ch: string) => {
    return ch.toUpperCase();
  });
};

// A StyleX key has to be an identifier, and a selector is not one.
const toKey = (selector: string): string => {
  const cleaned = selector
    .replace(/^\./, '')
    .replace(/::?[a-z-]+(\([^)]*\))?/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return camel(cleaned) || 'base';
};

// The classifier, and the whole point of the script. Anything here that returns `residual` is a
// rule that would have to be redesigned rather than translated.
const classify = (rule: Rule): Verdict => {
  const { selector } = rule;

  if (selector.startsWith('@')) {
    return {
      kind: 'residual',
      reason: 'at-rule',
    };
  }

  if (selector.includes(',')) {
    return {
      kind: 'residual',
      reason: 'selector list',
    };
  }

  if (selector.includes(':has(')) {
    return {
      kind: 'residual',
      reason: ':has()',
    };
  }

  if (/[\w)\]]\s+[.[\w*]|>|\+|~/.test(selector)) {
    return {
      kind: 'residual',
      reason: 'combinator',
    };
  }

  if (selector.includes('[')) {
    return {
      kind: 'residual',
      reason: 'attribute selector',
    };
  }

  const match = /^\.([a-zA-Z0-9_-]+)/.exec(selector);

  if (match === null) {
    return {
      kind: 'residual',
      reason: 'not a class selector',
    };
  }

  const base = match[1] ?? '';
  const variant = selector.slice(match[0].length);

  // Pseudo-classes and pseudo-elements are the two things StyleX does support.
  if (variant !== '' && !/^(::?[a-z-]+(\([^)]*\))?)+$/.test(variant)) {
    return {
      kind: 'residual',
      reason: 'unsupported pseudo',
    };
  }

  return {
    kind: 'stylex',
    split: {
      base,
      variant,
      rule,
    },
  };
};

const parse = (css: string): readonly Rule[] => {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules: Rule[] = [];
  let depth = 0;
  let buffer = '';
  let selector = '';

  for (const ch of withoutComments) {
    if (ch === '{') {
      depth += 1;

      if (depth === 1) {
        selector = buffer.trim();
        buffer = '';
        continue;
      }
    }

    if (ch === '}') {
      depth -= 1;

      if (depth === 0) {
        rules.push({
          selector,
          body: buffer.trim(),
        });
        buffer = '';
        continue;
      }
    }

    buffer += ch;
  }

  return rules;
};

const declarations = (body: string, indent: string): string => {
  return body
    .split(';')
    .map((line) => {
      return line.trim();
    })
    .filter((line) => {
      return line.length > 0;
    })
    .map((line) => {
      const at = line.indexOf(':');
      const name = line.slice(0, at).trim();
      // A custom property keeps its literal name: camelCasing `--lnt-menu-pad` produces
      // `-LntMenuPad`, which is not an identifier and will not parse.
      const prop = name.startsWith('--') ? `'${name}'` : camel(name);
      // A CSS value may wrap across lines; a TypeScript string may not.
      const value = line.slice(at + 1).replace(/\s+/g, ' ').trim();

      return `${indent}${prop}: '${value.replace(/'/g, "\\'")}',`;
    })
    .join('\n');
};

const translate = (path: string): Report => {
  const css = readFileSync(path, 'utf8');
  const rules = parse(css);
  const groups = new Map<string, Split[]>();
  const residual: Rule[] = [];
  const reasons = new Map<string, number>();

  for (const rule of rules) {
    const verdict = classify(rule);

    if (verdict.kind === 'stylex') {
      const key = verdict.split.base;
      const bucket = groups.get(key) ?? [];

      bucket.push(verdict.split);
      groups.set(key, bucket);
    }
    else {
      residual.push(rule);
      reasons.set(verdict.reason, (reasons.get(verdict.reason) ?? 0) + 1);
    }
  }

  const name = basename(path, '.css');
  const folder = dirname(path);
  const out = join(folder, 'stylex');

  mkdirSync(out, { recursive: true });

  const entries = [...groups.entries()].map(([base, splits]) => {
    const inner = splits.map((split) => {
      const scope = split.variant === '' ? null : split.variant;

      return scope === null
        ? declarations(split.rule.body, '    ')
        : `    '${scope}': {\n${declarations(split.rule.body, '      ')}\n    },`;
    });

    return `  ${toKey(base)}: {\n${inner.join('\n')}\n  },`;
  });

  const header = `/* Generated by scripts/cssToStylex.ts from ${name}.css. Do not edit. */\n`
    + 'import * as stylex from \'@stylexjs/stylex\';\n\n'
    + `export const styles = stylex.create({\n${entries.join('\n')}\n});\n`;

  writeFileSync(join(out, `${name}.stylex.ts`), header, 'utf8');

  if (residual.length > 0) {
    const body = residual
      .map((rule) => {
        return `${rule.selector} {\n  ${rule.body}\n}`;
      })
      .join('\n\n');

    writeFileSync(
      join(out, `${name}.residual.css`),
      `/* Rules StyleX cannot express. Shipped as plain CSS. */\n\n${body}\n`,
      'utf8',
    );
  }

  return {
    file: name,
    total: rules.length,
    translated: rules.length - residual.length,
    reasons,
  };
};

const walk = (dir: string): readonly string[] => {
  const found: string[] = [];

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);

    if (entry.isDirectory() && entry.name !== 'stylex') {
      found.push(...walk(path));
    }
    else if (entry.isFile() && entry.name.endsWith('.css')) {
      found.push(path);
    }
  }

  return found;
};

const reports = walk(SRC).map(translate);
const total = reports.reduce((sum, r) => {
  return sum + r.total;
}, 0);
const done = reports.reduce((sum, r) => {
  return sum + r.translated;
}, 0);
const allReasons = new Map<string, number>();

for (const report of reports) {
  for (const [reason, count] of report.reasons) {
    allReasons.set(reason, (allReasons.get(reason) ?? 0) + count);
  }
}

const lines = [
  '',
  'component                 rules   stylex   residual',
  '------------------------------------------------------',
  ...[...reports]
    .sort((a, b) => {
      return b.total - a.total;
    })
    .map((r) => {
      const pad = r.file.padEnd(24);
      const t = String(r.total).padStart(6);
      const s = String(r.translated).padStart(8);
      const x = String(r.total - r.translated).padStart(10);

      return `${pad}${t}${s}${x}`;
    }),
  '------------------------------------------------------',
  `TOTAL                   ${String(total).padStart(6)}${String(done).padStart(8)}`
  + String(total - done).padStart(10),
  '',
  `StyleX coverage: ${String(Math.round((done / total) * 100))}%`,
  '',
  'Residual by reason:',
  ...[...allReasons.entries()]
    .sort((a, b) => {
      return b[1] - a[1];
    })
    .map(([reason, count]) => {
      return `  ${reason.padEnd(22)}${String(count).padStart(5)}`;
    }),
  '',
];

process.stdout.write(lines.join('\n'));
