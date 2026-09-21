import * as stylex from '@stylexjs/stylex';

import { cx, passthrough } from '@utils/propsUtils.ts';

import { Button } from '@primitives/button/Button.tsx';

import { Select } from '@composites/select/Select.tsx';
import { Icon } from '@internal/icons/Icon.tsx';

import { styles } from './Pagination.stylex.ts';
import { GAP, pageWindow } from './partials/pageWindow.ts';

import type { PassthroughProps } from '@types';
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
        <Icon name={direction === -1 ? 'chevronLeft' : 'chevronRight'} />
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
                    key={`gap-${String(index)}`}
                    {...gapProps}
                    className={cx('lnt-pagination__gap', gapProps.className)}
                    aria-hidden="true"
                  >
                    &#8230;
                  </span>
                );
              }

              const current = slot === page;

              return (
                <Button
                  key={slot}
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
