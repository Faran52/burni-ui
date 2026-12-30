import { mkdirSync, writeFileSync } from 'node:fs';
import {
  dirname,
  relative,
  resolve,
  sep,
} from 'node:path';

import ts from 'typescript';

import { COMMON, OWN } from './descriptions.ts';

interface FieldEntry {
  readonly name: string;
  readonly type: string;
  readonly required: boolean;
  readonly initial: string | null;
  readonly about: string;
}

interface ShapeEntry {
  readonly name: string;
  readonly fields: readonly FieldEntry[];
}

interface ComponentEntry extends ShapeEntry {
  readonly slug: string;
  readonly shapes: readonly ShapeEntry[];
}

const PACKAGE = resolve(import.meta.dirname, '../../../packages/ui-react');
const COMPONENTS = resolve(PACKAGE, 'src/components');
const OUT = resolve(import.meta.dirname, '../src/generated/reference.ts');
const SOURCE = resolve(PACKAGE, 'src');
const SUFFIX = 'Props';

const configPath = resolve(PACKAGE, 'tsconfig.json');

const readFile = (path: string): string | undefined => {
  return ts.sys.readFile(path);
};

const config = ts.parseJsonConfigFileContent(
  ts.readConfigFile(configPath, readFile).config,
  ts.sys,
  PACKAGE,
);
const entryPath = resolve(COMPONENTS, 'index.ts');
const program = ts.createProgram([entryPath], config.options);
const checker = program.getTypeChecker();

const commentAbove = (node: ts.Node): string => {
  const text = node
    .getSourceFile()
    .getFullText();
  const start = node.getFullStart();
  const ranges = ts.getLeadingCommentRanges(text, start) ?? [];

  return ranges
    .map((range) => {
      return text
        .slice(range.pos, range.end)
        .replaceAll(/^\/\/|^\/\*\*?|\*\/$/g, '')
        .split('\n')
        .map((line) => {
          return line
            .trim()
            .replace(/^\*/, '')
            .trim();
        })
        .join(' ')
        .trim();
    })
    .join(' ');
};

const initialsOf = (declaration: ts.Declaration | undefined): ReadonlyMap<string, string> => {
  const found = new Map<string, string>();
  const render = declaration !== undefined && ts.isVariableDeclaration(declaration)
    ? declaration.initializer
    : undefined;
  const pattern = render !== undefined && ts.isArrowFunction(render) ? render.parameters[0]?.name : undefined;

  if (pattern !== undefined && ts.isObjectBindingPattern(pattern)) {
    pattern.elements
      .forEach((element) => {
        if (element.initializer !== undefined) {
          const name = element.propertyName ?? element.name;

          found.set(name.getText(), element.initializer.getText());
        }
      });
  }

  return found;
};

const isOurs = (node: ts.Node): boolean => {
  return node
    .getSourceFile()
    .fileName.startsWith(SOURCE);
};

// What a machine of Zag's adds to a component, without what every one of them shares.
const isMachine = (node: ts.Node): boolean => {
  const { fileName } = node.getSourceFile();

  return fileName.includes('/@zag-js/') && !fileName.includes('/@zag-js/types/');
};

// Required by one member of a union and ruled out by another, so optional to the reader.
const loosened = new Set<ts.PropertySignature>();

// A union of shapes lists every field any member has, and a field some member lacks is optional.
const signaturesOf = (type: ts.Type, isListed = isOurs): readonly ts.PropertySignature[] => {
  const members = type.isUnion() ? type.types : [type];
  const found = new Map<string, ts.PropertySignature>();
  const ruledOut = new Set<string>();

  members
    .flatMap((member) => {
      return checker.getPropertiesOfType(member);
    })
    .forEach((property) => {
      const signature = property.declarations?.find(ts.isPropertySignature);

      // `href?: undefined` rules a field out of one member, and says nothing of what it is.
      const isRuledOut = signature?.type?.kind === ts.SyntaxKind.UndefinedKeyword;

      if (isRuledOut) {
        ruledOut.add(property.name);
      }

      if (signature !== undefined && !isRuledOut && isListed(signature) && !found.has(property.name)) {
        found.set(property.name, signature);
      }
    });

  for (const [name, signature] of found) {
    if (ruledOut.has(name)) {
      loosened.add(signature);
    }
  }

  const all = [...found.values()];

  return all;
};

const undescribed = new Set<string>();
const used = new Set<string>();

// `OWN` may replace a comment written for whoever maintains the kit. `COMMON` only fills a gap.
const describe = (owner: string, name: string, comment: string): string => {
  const own = OWN[owner]?.[name];

  if (own !== undefined) {
    used.add(`${owner}.${name}`);

    return own;
  }

  if (comment !== '') {
    return comment;
  }

  const common = COMMON[name];

  if (common === undefined) {
    undescribed.add(`${owner}.${name}`);

    return '';
  }

  used.add(name);

  return common;
};

const toField = (
  owner: string,
  signature: ts.PropertySignature,
  initials: ReadonlyMap<string, string>,
): FieldEntry => {
  const name = signature.name.getText();
  const type = signature.type?.getText() ?? 'unknown';
  const [about = '', documented] = commentAbove(signature).split('@default');
  const initial = documented
    ?.replace(/^Value/, '')
    .trim();

  const described = describe(owner, name, about.trim());

  const field = {
    name,
    type: type
      .replaceAll(/\s+/g, ' ')
      .replace(/^\| /, '')
      .replace(/ \| undefined$/, '')
      .replace(/^\((.*)\)$/, '$1'),
    required: signature.questionToken === undefined && !loosened.has(signature),
    initial: initials.get(name) ?? initial ?? null,
    about: described,
  };

  return field;
};

const NO_INITIALS: ReadonlyMap<string, string> = new Map();

const entry = program.getSourceFile(entryPath);
const moduleSymbol = entry === undefined ? undefined : checker.getSymbolAtLocation(entry);

if (moduleSymbol === undefined) {
  throw new Error(`No exports found in ${entryPath}`);
}

const exported = new Map(checker
  .getExportsOfModule(moduleSymbol)
  .map((symbol) => {
    const target = (symbol.flags & ts.SymbolFlags.Alias) === 0 ? symbol : checker.getAliasedSymbol(symbol);
    const pair = [symbol.name, target] as const;

    return pair;
  }));

// The types a field names, and the ones those name in turn.
const shapesOf = (signatures: readonly ts.PropertySignature[]): readonly ShapeEntry[] => {
  const found = new Map<string, ShapeEntry>();

  const visit = (node: ts.Node): void => {
    if (ts.isTypeReferenceNode(node)) {
      const symbol = checker.getSymbolAtLocation(node.typeName);
      const target = symbol !== undefined && (symbol.flags & ts.SymbolFlags.Alias) !== 0
        ? checker.getAliasedSymbol(symbol)
        : symbol;
      const declaration = target?.declarations?.[0];
      const name = target?.name ?? '';

      // A type of the framework-free half is the reader's to fill in once this half exports it.
      const own = declaration !== undefined && isOurs(declaration);
      const passedOn = !own && target !== undefined && exported.get(name) === target;

      if (declaration !== undefined && (own || passedOn) && !found.has(name)) {
        const fields = signaturesOf(checker.getTypeAtLocation(declaration), (field) => {
          return isOurs(field) || passedOn;
        });

        if (fields.length > 0) {
          found.set(name, {
            name,
            fields: fields
              .map((field) => {
                return toField(name, field, NO_INITIALS);
              }),
          });

          fields.forEach(visit);
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  signatures.forEach(visit);

  const all = [...found.values()];

  return all;
};

const reference = [...exported]
  .flatMap(([name, symbol]) => {
    const props = exported.get(`${name}${SUFFIX}`);
    const declaration = props?.declarations?.[0];

    if (props === undefined || declaration === undefined) {
      const undocumented: readonly ComponentEntry[] = [];

      return undocumented;
    }

    const [, slug = ''] = relative(COMPONENTS, declaration.getSourceFile().fileName).split(sep);
    const declared = checker.getDeclaredTypeOfSymbol(props);
    const signatures = signaturesOf(declared, (node) => {
      return isOurs(node) || isMachine(node);
    })
      .filter((signature) => {
        const key = signature.name.getText();

        return key !== 'ids';
      });
    const initials = initialsOf(symbol.declarations?.[0]);
    const component: readonly ComponentEntry[] = [{
      slug,
      name,
      fields: signatures
        .map((signature) => {
          return toField(name, signature, initials);
        }),
      shapes: shapesOf(signatures),
    }];

    return component;
  })
  .toSorted((left, right) => {
    return left.name.localeCompare(right.name);
  });

const unused = [
  ...Object.keys(COMMON),
  ...Object.entries(OWN)
    .flatMap(([owner, fields]) => {
      return Object.keys(fields)
        .map((name) => {
          return `${owner}.${name}`;
        });
    }),
]
  .filter((key) => {
    return !used.has(key);
  });

if (undescribed.size > 0 || unused.length > 0) {
  const missing = [...undescribed].join(', ');
  const stale = unused.join(', ');

  throw new Error(`scripts/descriptions.ts does not match the kit.
Without a description: ${missing === '' ? 'none' : missing}
Described but not there: ${stale === '' ? 'none' : stale}`);
}

mkdirSync(dirname(OUT), { recursive: true });

writeFileSync(OUT, `// Generated by scripts/buildReference.ts from the components' own types. Do not edit.
export interface Field {
  readonly name: string;
  readonly type: string;
  readonly required: boolean;
  readonly initial: string | null;
  readonly about: string;
}

export interface Shape {
  readonly name: string;
  readonly fields: readonly Field[];
}

export interface Component extends Shape {
  readonly slug: string;
  readonly shapes: readonly Shape[];
}

export const reference: readonly Component[] = ${JSON.stringify(reference, null, 2)};
`);
