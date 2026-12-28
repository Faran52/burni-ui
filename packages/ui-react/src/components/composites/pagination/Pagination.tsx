import {
  ariaAttr,
  cx,
  paginationStyles as styles,
  part,
  passthrough,
} from '@linteljs/design';
import * as pagination from '@zag-js/pagination';
import { normalizeProps } from '@zag-js/react';
import { useId } from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { useMachine } from '@hooks/useMachine.ts';
import { Button } from '@primitives/button/Button.tsx';

import { Select } from '@composites/select/Select.tsx';
import { Icon } from '@internal';

import type { PassthroughProps } from '@linteljs/design';
import type { ButtonProps } from '@primitives/button/Button.tsx';
import type { FC, ReactNode } from 'react';

export interface PaginationProps extends PassthroughProps {
  // One-based. Controlled, always.
  readonly page: number;
  readonly onPageChange: (page: number) => void;
  // Total rows, not total pages: the caller knows how many things it has, not how they divide.
  readonly count: number;
  readonly pageSize?: number | undefined;
  // Omit it and no size control is drawn.
  readonly onPageSizeChange?: ((size: number) => void)
    | undefined;
  readonly pageSizeOptions?: readonly number[] | undefined;
  // Pages shown either side of the current one.
  readonly siblingCount?: number | undefined;
  readonly showRange?: boolean | undefined;
  // Two steps and a count. For a narrow container, not a narrow window.
  readonly compact?: boolean | undefined;
  // Names the nav, so two on one page are distinguishable.
  readonly label: string;
  readonly sizeLabel?: string | undefined;
  readonly previousLabel?: string | undefined;
  readonly nextLabel?: string | undefined;
  readonly formatRange?: ((from: number, to: number, count: number) => string)
    | undefined;
  readonly className?: string | undefined;
}

const DEFAULT_SIZES = [10, 25, 50, 100] as const;

export const Pagination: FC<PaginationProps> = ({
  page,
  onPageChange,
  count,
  pageSize = 25,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_SIZES,
  siblingCount = 1,
  showRange = true,
  compact = false,
  label,
  sizeLabel = 'Rows per page',
  previousLabel = 'Previous page',
  nextLabel = 'Next page',
  formatRange,
  className,
  ...rest
}) => {
  const id = useId();
  const service = useMachine(pagination.machine, {
    id,
    count,
    page,
    pageSize,
    siblingCount,
    onPageChange: (details) => {
      onPageChange(details.page);
    },
    onPageSizeChange: (details) => {
      onPageSizeChange?.(details.pageSize);
    },
  });
  const api = pagination.connect(service, normalizeProps);
  const { start, end } = api.pageRange;
  const from = count === 0 ? 0 : start + 1;
  const to = Math.min(end + 1, count);

  const step = (control: ButtonProps['control'], back: boolean, ariaLabel: string): ReactNode => {
    const spent = back ? api.previousPage === null : api.nextPage === null;

    return (
      <Button
        control={control}
        variant="ghost"
        size="sm"
        aria-label={ariaLabel}
        aria-disabled={ariaAttr(spent)}
        style={spent ? styles.stepSpent : undefined}
      >
        <Icon name={back ? 'chevronLeft' : 'chevronRight'} size={14} />
      </Button>
    );
  };

  return (
    <nav
      {...machinePart(api.getRootProps(), cx('ljd-pagination', className), styles.root)}
      aria-label={label}
      {...passthrough(rest)}
    >
      <div {...part('ljd-pagination__start', styles.start)}>
        {showRange && (
          <span {...part('ljd-pagination__range', styles.range)}>
            {formatRange === undefined
              ? `${String(from)}–${String(to)} of ${String(count)}`
              : formatRange(from, to, count)}
          </span>
        )}
        {onPageSizeChange !== undefined && (
          <div {...part('ljd-pagination__size', styles.size)}>
            <Select
              label={sizeLabel}
              size="sm"
              value={String(pageSize)}
              options={pageSizeOptions.map((size) => {
                return {
                  value: String(size),
                  label: String(size),
                };
              })}
              onValueChange={(next) => {
                api.setPageSize(Number(next));
              }}
            />
          </div>
        )}
      </div>

      <div {...part('ljd-pagination__pages', styles.pages)}>
        {step(api.getPrevTriggerProps(), true, previousLabel)}
        {compact
          ? (
              <span {...part('ljd-pagination__count', styles.count)}>
                {String(page)}
                {' / '}
                {String(api.totalPages)}
              </span>
            )
          : api.pages.map((slot, index) => {
              // Keyed by where the slot is, not by what is in it, so the count is constant and a
              // button survives a page change to transition.
              const key = `slot-${String(index)}`;

              if (slot.type === 'ellipsis') {
                return (
                  <span
                    key={key}
                    {...machinePart(api.getEllipsisProps({ index }), 'ljd-pagination__gap', styles.gap)}
                    aria-hidden="true"
                  >
                    &#8230;
                  </span>
                );
              }

              const current = slot.value === api.page;

              return (
                <Button
                  key={key}
                  control={api.getItemProps({
                    type: 'page',
                    value: slot.value,
                  })}
                  variant={current ? 'subtle' : 'ghost'}
                  size="sm"
                  style={current ? [styles.page, styles.pageCurrent] : styles.page}
                >
                  {String(slot.value)}
                </Button>
              );
            })}
        {step(api.getNextTriggerProps(), false, nextLabel)}
      </div>
    </nav>
  );
};
