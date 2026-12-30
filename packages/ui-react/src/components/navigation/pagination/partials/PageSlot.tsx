import {
  markTravel,
  paginationStyles as styles,
  part,
} from '@burni-ui/design';
import { useTurn } from '@hooks/useTurn.ts';
import { machinePart } from '@utils/propsUtils.ts';

import { Button } from '../../../general/button/Button.tsx';

import type * as pagination from '@zag-js/pagination';
import type { FC, RefCallback } from 'react';

export interface PageSlotProps {
  readonly api: pagination.Api;
  readonly slot: pagination.Api['pages'][number];
  readonly index: number;
  readonly markRef: RefCallback<HTMLElement>;
}

const AFTER_SECOND = 2.5;
const BEFORE_LAST_TWO = 1.5;

// A place in the row. The row keeps its length, and what stands in a place changes as the pages go by.
export const PageSlot: FC<PageSlotProps> = ({
  api,
  slot,
  index,
  markRef,
}) => {
  // A gap stands past the second page, or before the last but one.
  const gap = index === 1 ? AFTER_SECOND : api.totalPages - BEFORE_LAST_TWO;
  const place = slot.type === 'page' ? slot.value : gap;
  const turned = useTurn(place);

  if (slot.type === 'ellipsis') {
    const ellipsisProps = machinePart(
      api.getEllipsisProps({ index }),
      'burni-pagination__gap',
      styles.gap,
      turned,
    );

    return (
      <span
        {...ellipsisProps}
        aria-hidden="true"
      >
        &#8230;
      </span>
    );
  }

  const { value } = slot;
  const current = value === api.page;
  const style = [
    styles.page,
    markTravel.item,
    current && styles.pageCurrent,
  ];

  return (
    <Button
      control={api.getItemProps({
        type: 'page',
        value,
      })}
      variant="ghost"
      size="sm"
      style={style}
    >
      {current && <span ref={markRef} {...part('burni-pagination__mark', markTravel.mark)} />}
      <span key={value} {...part('burni-pagination__number', turned)}>{String(value)}</span>
    </Button>
  );
};
