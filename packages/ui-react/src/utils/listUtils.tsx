import { optionStyles as styles, part } from '@linteljs/ui';

import type { ReactNode } from 'react';

interface Grouped {
  readonly group: string | undefined;
  readonly startsGroup: boolean;
}

/**
 * Where a group label belongs in a flat option list.
 *
 * Worked out before the render rather than during it: a boundary is a property of the list, and
 * tracking it in a variable the map mutates is a reassignment after render.
 */
export const groupBoundaries = (
  groups: readonly (string | undefined)[],
): readonly Grouped[] => {
  return groups.map((group, index) => {
    return {
      group,
      startsGroup: group !== undefined && group !== groups[index - 1],
    };
  });
};

export const GroupLabel = ({ label }: { readonly label: string }): ReactNode => {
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

  return (
    <>
      {at === -1 ? label : label.slice(0, at)}
      {at !== -1 && (
        <>
          <mark {...part('lnt-option__match', styles.match)}>{label.slice(at, at + query.length)}</mark>
          {label.slice(at + query.length)}
        </>
      )}
    </>
  );
};
