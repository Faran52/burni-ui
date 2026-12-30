import {
  code as codeStyles,
  type DiffRow,
  diffStyles as styles,
  part,
} from '@burni-ui/design';
import { CodeTokens } from '@internal';

import type { FC } from 'react';

export interface DiffLineProps {
  readonly row: DiffRow;
}

const SIGNS = {
  added: '+',
  removed: '−',
} as const;

const TAGS = {
  added: 'ins',
  removed: 'del',
} as const;

export const DiffLine: FC<DiffLineProps> = ({ row }) => {
  const {
    mark,
    oldNumber,
    newNumber,
    tokens,
  } = row;
  // What a screen reader is told instead of the sign and the tint.
  const Row = mark === undefined ? 'span' : TAGS[mark];

  return (
    <Row
      data-mark={mark}
      {...part(
        'burni-diff__line',
        styles.row,
        mark !== undefined && codeStyles.marked,
        mark !== undefined && codeStyles[mark],
      )}
    >
      <span aria-hidden="true" {...part('burni-diff__number', styles.number)}>{oldNumber}</span>
      <span aria-hidden="true" {...part('burni-diff__number', styles.number)}>{newNumber}</span>
      <span
        aria-hidden="true"
        {...part(
          'burni-diff__sign',
          styles.sign,
          mark === 'added' && codeStyles.addedSign,
          mark === 'removed' && codeStyles.removedSign,
        )}
      >
        {mark === undefined ? '' : SIGNS[mark]}
      </span>
      <span {...part('burni-diff__text', styles.text)}>
        <CodeTokens tokens={tokens} />
      </span>
    </Row>
  );
};
