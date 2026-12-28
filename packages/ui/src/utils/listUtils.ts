export interface Groupable {
  readonly group?: string | undefined;
}

export interface Grouped<Item> {
  readonly item: Item;
  readonly group: string | undefined;
  readonly startsGroup: boolean;
}

export interface GroupRun<Item> {
  readonly group: string | undefined;
  readonly items: readonly Item[];
}

interface OpenRun<Item> {
  readonly group: string | undefined;
  readonly items: Item[];
}

// Where a group label belongs in a flat list.
export const groupBoundaries = <Item extends Groupable>(
  items: readonly Item[],
): readonly Grouped<Item>[] => {
  return items
    .map((item, index) => {
      const listRow = {
        item,
        group: item.group,
        startsGroup: item.group !== undefined && item.group !== items[index - 1]?.group,
      };

      return listRow;
    });
};

// Runs rather than boundaries, for `optgroup` and anything else that wraps its group.
export const groupRuns = <Item extends Groupable>(
  items: readonly Item[],
): readonly GroupRun<Item>[] => {
  const runs: OpenRun<Item>[] = [];

  for (const item of items) {
    const last = runs.at(-1);

    if (last !== undefined && last.group === item.group) {
      last.items.push(item);
    }
    else {
      runs.push({
        group: item.group,
        items: [item],
      });
    }
  }

  return runs;
};
