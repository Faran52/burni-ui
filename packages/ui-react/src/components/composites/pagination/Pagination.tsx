import {
  cx,
  paginationStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { Icon } from '@internal';
import { Button, type ButtonProps } from '@primitives/button/Button.tsx';
import { machinePart } from '@utils/propsUtils.ts';
import * as pagination from '@zag-js/pagination';
import { normalizeProps } from '@zag-js/react';
import {
  type FC,
  type ReactNode,
  useId,
} from 'react';

import { Select } from '../select/Select.tsx';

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

const PAGE_SIZES = {
  short: 10,
  medium: 25,
  long: 50,
  longest: 100,
} as const;

const DEFAULT_SIZES = Object.values(PAGE_SIZES);

export const Pagination: FC<PaginationProps> = ({
  page,
  onPageChange,
  count,
  pageSize = PAGE_SIZES.medium,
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
  // An empty list is still one page, though Zag counts none.
  const totalPages = Math.max(api.totalPages, 1);

  const step = (control: ButtonProps['control'], back: boolean, ariaLabel: string): ReactNode => {
    const spent = back ? api.page === 1 : api.page >= totalPages;

    return (
      <Button
        control={control}
        variant="ghost"
        size="sm"
        aria-label={ariaLabel}
        style={spent ? styles.stepSpent : undefined}
      >
        <Icon name={back ? 'chevronLeft' : 'chevronRight'} size={14} />
      </Button>
    );
  };

  const rootProps = machinePart(api.getRootProps(), cx('burni-pagination', className), styles.root);
  const previousStep = step(api.getPrevTriggerProps(), true, previousLabel);
  const nextStep = step(api.getNextTriggerProps(), false, nextLabel);

  return (
    <nav
      {...rootProps}
      aria-label={label}
      {...passthrough(rest)}
    >
      <div {...part('burni-pagination__start', styles.start)}>
        {showRange && (
          <span {...part('burni-pagination__range', styles.range)}>
            {formatRange === undefined
              ? `${String(from)}–${String(end)} of ${String(count)}`
              : formatRange(from, end, count)}
          </span>
        )}
        {onPageSizeChange !== undefined && (
          <div {...part('burni-pagination__size', styles.size)}>
            <Select
              label={sizeLabel}
              size="sm"
              value={String(pageSize)}
              options={pageSizeOptions
                .map((size) => {
                  const sizeOption = {
                    value: String(size),
                    label: String(size),
                  };

                  return sizeOption;
                })}
              onValueChange={(next) => {
                api.setPageSize(Number(next));
              }}
            />
          </div>
        )}
      </div>

      <div {...part('burni-pagination__pages', styles.pages)}>
        {previousStep}
        {compact
          ? (
              <span {...part('burni-pagination__count', styles.count)}>
                {String(page)}
                {' / '}
                {String(totalPages)}
              </span>
            )
          : api.pages
              .map((slot, index) => {
                // Keyed by where the slot is, not by what is in it, so the count is constant and a
                // button survives a page change to transition.
                const key = `slot-${String(index)}`;

                if (slot.type === 'ellipsis') {
                  const ellipsisProps = machinePart(
                    api.getEllipsisProps({ index }),
                    'burni-pagination__gap',
                    styles.gap,
                  );

                  return (
                    <span
                      key={key}
                      {...ellipsisProps}
                      aria-hidden="true"
                    >
                      &#8230;
                    </span>
                  );
                }

                const current = slot.value === api.page;

                const style = [styles.page, styles.pageCurrent];

                return (
                  <Button
                    key={key}
                    control={api.getItemProps({
                      type: 'page',
                      value: slot.value,
                    })}
                    variant={current ? 'subtle' : 'ghost'}
                    size="sm"
                    style={current ? style : styles.page}
                  >
                    {String(slot.value)}
                  </Button>
                );
              })}
        {nextStep}
      </div>
    </nav>
  );
};
