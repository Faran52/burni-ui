import { optionStyles as styles, part } from '@burni-ui/design';

import type { FC, ReactNode } from 'react';

export interface GroupLabelProps {
  readonly label: string;
}

export const GroupLabel: FC<GroupLabelProps> = ({ label }) => {
  return (
    <div {...part('burni-optgroup__label', styles.groupLabel)} role="presentation">
      {label}
    </div>
  );
};

// The part of a label that matched what was typed, marked. `query` arrives already lowered,
// because it is one value shared by every row in the list.
export const highlight = (label: string, query: string): ReactNode => {
  const at = query === ''
    ? -1
    : label
        .toLowerCase()
        .indexOf(query);

  if (at === -1) {
    return <>{label}</>;
  }

  return (
    <>
      {label.slice(0, at)}
      <mark {...part('burni-option__match', styles.match)}>{label.slice(at, at + query.length)}</mark>
      {label.slice(at + query.length)}
    </>
  );
};
