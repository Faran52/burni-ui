export interface FlatRow<Row> {
  readonly row: Row;
  readonly key: string;
  readonly depth: number;
  readonly parent: string | undefined;
  readonly hasChildren: boolean;
  // A collapsed subtree is still rendered, because a row that has never existed cannot animate
  // open. It sits at zero height until its parent says otherwise.
  readonly open: boolean;
}

interface Walk<Row> {
  readonly rows: readonly Row[];
  readonly rowKey: (row: Row) => string;
  readonly getChildren: ((row: Row) => readonly Row[] | undefined)
    | undefined;
  readonly expanded: ReadonlySet<string>;
}

/**
 * Depth-first, into one flat list.
 *
 * Children are siblings in the DOM rather than nested tables, which is what lets one `<tbody>`
 * keep a single column grid: a nested table has its own widths and nothing lines up down the page.
 */
export const flattenRows = <Row>({
  rows,
  rowKey,
  getChildren,
  expanded,
}: Walk<Row>): readonly FlatRow<Row>[] => {
  const out: FlatRow<Row>[] = [];
  // Keyed rather than scanned: `out.some` inside the walk made flattening quadratic in the row
  // count, and a parent is always pushed before the child that asks about it.
  const openByKey = new Map<string, boolean>();

  const walk = (level: readonly Row[], depth: number, parent: string | undefined): void => {
    for (const row of level) {
      const key = rowKey(row);
      const children = getChildren?.(row);
      const hasChildren = children !== undefined && children.length > 0;
      // A subtree only counts as open if every ancestor above it is, so collapsing a parent takes
      // its grandchildren with it without the caller having to prune the set.
      const open = parent === undefined
        || (expanded.has(parent) && openByKey.get(parent) === true);

      openByKey.set(key, open);
      out.push({
        row,
        key,
        depth,
        parent,
        hasChildren,
        open,
      });

      if (hasChildren) {
        walk(children, depth + 1, key);
      }
    }
  };

  walk(rows, 0, undefined);

  return out;
};
