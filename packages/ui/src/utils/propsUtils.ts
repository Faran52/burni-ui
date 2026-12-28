import * as stylex from '@stylexjs/stylex';

import type {
  PassthroughKey,
  PassthroughProps,
  PassthroughValue,
  StyleArg,
} from '@types';

export interface PartProps {
  readonly className: string;
  readonly style?: Readonly<Record<string, string | number>> | undefined;
}

interface Collected extends Partial<Record<PassthroughKey, PassthroughValue>> {
  id?: string;
}

const allowed = (key: string): key is PassthroughKey => {
  return key.startsWith('data-') || key.startsWith('aria-');
};

// One stylesheet with BEM-ish names has nothing to merge, so this replaces clsx and tailwind-merge.
export const cx = (...parts: readonly (string | false | null | undefined)[]): string => {
  return parts
    .filter(Boolean)
    .join(' ');
};

// Separating the two let one ship without the other, which is how Select once drew rows that no
// rule matched. A consumer className goes through `cx` in the first argument.
export const part = (name: string, ...styles: readonly StyleArg[]): PartProps => {
  const props = stylex.props(...styles);

  const partProps: PartProps = {
    ...props,
    className: cx(name, props.className),
  };

  return partProps;
};

// Zag's own spelling, so the kit and the machines write the same DOM: a data attribute is present
// and empty, an aria attribute is the string "true".
export const dataAttr = (on: boolean | undefined): '' | undefined => {
  return on === true ? '' : undefined;
};

export const ariaAttr = (on: boolean | undefined): 'true' | undefined => {
  return on === true ? 'true' : undefined;
};

// A runtime filter as well as a type: a JavaScript consumer has no compiler, and a silently
// honoured onKeyDown would break a keyboard contract the component promises.
export const passthrough = (rest: PassthroughProps): PassthroughProps => {
  const out: Collected = {};

  for (const key of Object.keys(rest)) {
    const value = rest[key as PassthroughKey];

    if (key === 'id' && typeof value === 'string') {
      out.id = value;
    }
    else if (allowed(key) && value !== undefined) {
      out[key] = value;
    }
  }

  return out;
};
