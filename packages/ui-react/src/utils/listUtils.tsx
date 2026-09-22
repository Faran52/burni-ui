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

/**
 * Where a group label belongs in a flat list.
 *
 * Carries the item rather than returning boundaries to index back against: the parallel form
 * needed a guard for an element that could not be missing, in both callers.
 */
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

export const GroupLabel: FC<GroupLabelProps> = ({ label }) => {
  return (
    <li {...part('lnt-optgroup__label', styles.groupLabel)} role="presentation">
      {label}
    </li>
  );
};

/**
 * The part of a label that matched what was typed, marked.
 *
 * The match is found rather than assumed: a caller filtering remotely can return rows that match
 * on something the label does not show, and highlighting a substring that is not there would be
 * the component inventing a reason.
 */
export const highlight = (label: string, query: string): ReactNode => {
  const at = query === '' ? -1 : label.toLowerCase().indexOf(query.toLowerCase());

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
