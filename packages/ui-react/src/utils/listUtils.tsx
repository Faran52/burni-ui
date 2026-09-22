import { optionStyles as styles, part } from '@linteljs/ui';

import type { FC, ReactNode } from 'react';

export interface GroupLabelProps {
  readonly label: string;
}

export interface Grouped<Item> {
  readonly item: Item;
  readonly group: string | undefined;
  readonly startsGroup: boolean;
}

interface Groupable {
  readonly group?: string | undefined;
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
  return items.map((item, index) => {
    return {
      item,
      group: item.group,
      startsGroup: item.group !== undefined && item.group !== items[index - 1]?.group,
    };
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

export const GroupLabel: FC<GroupLabelProps> = ({ label }) => {
  return (
    <div {...part('lnt-optgroup__label', styles.groupLabel)} role="presentation">
      {label}
    </div>
  );
};

// The part of a label that matched what was typed, marked. `query` arrives already lowered,
// because it is one value shared by every row in the list.
export const highlight = (label: string, query: string): ReactNode => {
  const at = query === '' ? -1 : label.toLowerCase().indexOf(query);

  if (at === -1) {
    return <>{label}</>;
  }

  return (
    <>
      {label.slice(0, at)}
      <mark {...part('lnt-option__match', styles.match)}>{label.slice(at, at + query.length)}</mark>
      {label.slice(at + query.length)}
    </>
  );
};
