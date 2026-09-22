import {
  cx,
  GAP,
  pageWindow,
  paginationStyles as styles,
  passthrough,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';

import { Button } from '@primitives';

import { Select } from '@composites/select/Select.tsx';
import { Icon } from '@internal';

import type { PassthroughProps } from '@linteljs/ui';
import type { ReactNode } from 'react';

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

export const Pagination = ({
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
}: PaginationProps): ReactNode => {
  const pages = Math.max(1, Math.ceil(count / pageSize));
  const from = count === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, count);
  const atStart = page <= 1;
  const atEnd = page >= pages;

  const rootProps = stylex.props(styles.root);
  const startProps = stylex.props(styles.start);
  const rangeProps = stylex.props(styles.range);
  const sizeProps = stylex.props(styles.size);
  const pagesProps = stylex.props(styles.pages);
  const gapProps = stylex.props(styles.gap);
  const countProps = stylex.props(styles.count);

  const step = (direction: -1 | 1, spent: boolean, ariaLabel: string): ReactNode => {
    return (
      <Button
        variant="ghost"
        size="sm"
        aria-label={ariaLabel}
        aria-disabled={spent || undefined}
        style={spent ? styles.stepSpent : undefined}
        onClick={spent
          ? undefined
          : () => {
              onPageChange(page + direction);
            }}
      >
        <Icon name={direction === -1 ? 'chevronLeft' : 'chevronRight'} size={14} />
      </Button>
    );
  };

  return (
    <nav
      aria-label={label}
      {...passthrough(rest)}
      {...rootProps}
      className={cx('lnt-pagination', rootProps.className, className)}
    >
      <div {...startProps} className={cx('lnt-pagination__start', startProps.className)}>
        {showRange && (
          <span {...rangeProps} className={cx('lnt-pagination__range', rangeProps.className)}>
            {formatRange === undefined
              ? `${String(from)}–${String(to)} of ${String(count)}`
              : formatRange(from, to, count)}
          </span>
        )}
        {onPageSizeChange !== undefined && (
          <div {...sizeProps} className={cx('lnt-pagination__size', sizeProps.className)}>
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
                onPageSizeChange(Number(next));
                // A size change means the old page number names different rows, so it resets.
                onPageChange(1);
              }}
            />
          </div>
        )}
      </div>

      <div {...pagesProps} className={cx('lnt-pagination__pages', pagesProps.className)}>
        {step(-1, atStart, previousLabel)}
        {compact
          ? (
              <span {...countProps} className={cx('lnt-pagination__count', countProps.className)}>
                {String(page)}
                {' / '}
                {String(pages)}
              </span>
            )
          : pageWindow(page, pages, siblingCount).map((slot, index) => {
              if (slot === GAP) {
                return (
                  <span
                    key={`slot-${String(index)}`}
                    {...gapProps}
                    className={cx('lnt-pagination__gap', gapProps.className)}
                    aria-hidden="true"
                  >
                    &#8230;
                  </span>
                );
              }

              const current = slot === page;

              /*
               * Keyed by where the slot is, not by what is in it. Keyed by the page number, a
               * slot that goes from 3 to 4 is a different element to React, so it is torn down
               * and built again and the fill has nothing to move from: the highlight appeared
               * and disappeared rather than travelling. The bar is a fixed run of positions now,
               * which is what makes a position a usable identity, and Button already transitions
               * its background.
               */
              return (
                <Button
                  key={`slot-${String(index)}`}
                  variant={current ? 'subtle' : 'ghost'}
                  size="sm"
                  aria-current={current ? 'page' : undefined}
                  style={current ? [styles.page, styles.pageCurrent] : styles.page}
                  onClick={current
                    ? undefined
                    : () => {
                        onPageChange(slot);
                      }}
                >
                  {String(slot)}
                </Button>
              );
            })}
        {step(1, atEnd, nextLabel)}
      </div>
    </nav>
  );
};
