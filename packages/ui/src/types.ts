import type { StyleXStyles } from '@stylexjs/stylex';

export type PassthroughValue = string | number | boolean;

export type PassthroughKey = `data-${string}` | `aria-${string}`;

// id is separate because React types it as string, not as an attribute value.
export type PassthroughProps = Partial<Record<PassthroughKey, PassthroughValue>> & {
  readonly id?: string | undefined;
};

export type Axis = 'block' | 'inline';

/**
 * The composition escape hatch, and the only one that works.
 *
 * A className handed to a child cannot override the child own atomic classes: which rule wins is
 * decided by stylesheet order, not by the order of names in the attribute. Passing the style
 * object lets the child merge it inside its own `stylex.props()` call, where last wins.
 */
export type StyleProp = StyleXStyles;
