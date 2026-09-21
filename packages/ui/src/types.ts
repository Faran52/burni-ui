export type PassthroughValue = string | number | boolean;

export type PassthroughKey = `data-${string}` | `aria-${string}`;

// id is separate because React types it as string, not as an attribute value.
export type PassthroughProps = Partial<Record<PassthroughKey, PassthroughValue>> & {
  readonly id?: string | undefined;
};

export type Axis = 'block' | 'inline';
