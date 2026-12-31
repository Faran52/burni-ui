import {
  part,
  popSurface,
  selectStyles as styles,
  surface,
} from '@burni-ui/design';
import { ScrollArea } from '@components/layout/scroll-area/ScrollArea.tsx';
import { useBend } from '@hooks/useBend.ts';
import { useEasedHeight } from '@hooks/useEasedHeight.ts';
import { GroupLabel, highlight } from '@utils/listUtils.tsx';
import { portal } from '@utils/portalUtils.tsx';
import { machinePart, raisedPositioner } from '@utils/propsUtils.ts';
import { mergeProps, type PropTypes } from '@zag-js/react';
import { invariant } from 'es-toolkit';
import {
  type FC,
  Fragment,
  type ReactNode,
  useEffect,
  useRef,
} from 'react';

import { type ListOption, Option } from '../option/Option.tsx';

import type { OptionList, OptionRow } from '@hooks/useOptionList.ts';

// The slice of a select or combobox api this needs, so one panel serves both machines.
interface ItemProps {
  readonly item: ListOption;
}

export interface OptionPanelApi {
  readonly getPositionerProps: () => PropTypes['element'];
  readonly getContentProps: () => PropTypes['element'];
  readonly getItemProps: (props: ItemProps) => PropTypes['element'];
  readonly getItemIndicatorProps: (props: ItemProps) => PropTypes['element'];
}

export interface OptionPanelProps {
  readonly api: OptionPanelApi;
  readonly list: OptionList;
  readonly ref: (node: HTMLElement | null) => void;
  readonly mounted: boolean;
  readonly exiting: boolean;
  readonly flat: boolean;
  // Marks the matched run in each label, already lowered. Only a component owning an input passes one.
  readonly query?: string | undefined;
  // A first load: there is nothing to window yet, so this replaces the list. Same shape as Table.
  readonly loading?: ReactNode;
  // Rows the panel does not own: what was typed, or why the list is empty. Never virtualised.
  readonly children?: ReactNode;
}

export const OptionPanel: FC<OptionPanelProps> = ({
  api,
  list,
  ref,
  mounted,
  exiting,
  flat,
  query,
  loading,
  children,
}) => {
  const bend = useBend(ref);
  const lowered = query?.toLowerCase();
  const easedRef = useEasedHeight();
  const scrollerRef = useRef<HTMLDivElement>(null);

  const { setScrollNode } = list.window;
  // Hidden rows measure as nothing, so a window over them would never fill.
  const drawn = mounted || !list.windowed;

  /**
   * The virtualizer observes the scroller once and caches its rect. Behind `hidden` that rect is
   * 0x0 and every range comes out empty, so it is handed the node only while the panel is open.
   * The setter, not the list: the list is a fresh object every render, and an effect that sets
   * state on every render of a component it re-renders does not terminate.
   */
  useEffect(() => {
    setScrollNode(mounted ? scrollerRef.current : null);
  }, [mounted, setScrollNode]);

  // One renderer for both paths, so a plain list and a windowed one cannot drift apart.
  const renderRow = (row: OptionRow): ReactNode => {
    return row.kind === 'group'
      ? <GroupLabel label={row.label} />
      : (
          <Option
            label={row.item.label}
            labelNode={lowered === undefined ? undefined : highlight(row.item.label, lowered)}
            detail={row.item.detail}
            detailLine={list.twoLine}
            icon={row.item.icon}
            disabled={row.item.disabled}
            rowProps={api.getItemProps({ item: row.item })}
            indicatorProps={api.getItemIndicatorProps({ item: row.item })}
          />
        );
  };

  // A Card sets backdrop-filter, and a filter creates a stacking context no z-index and no
  // position:fixed escapes. Only leaving the subtree works.
  const contentMergedProps = mergeProps(api.getContentProps(), { hidden: !mounted });
  const sizerProps = part('burni-listbox__sizer', styles.sizer, styles.sizerHeight(list.window.total));

  const positioner = raisedPositioner(api.getPositionerProps());

  return portal(
    <div {...positioner}>
      <div
        ref={bend}
        {...part(
          'burni-listbox',
          ...popSurface(flat, exiting),
          !exiting && surface.wide,
          styles.listbox,
          list.window.active && styles.listboxVirtual,
        )}
        hidden={!mounted}
      >
        <div ref={easedRef}>
          <ScrollArea
            maxHeight="var(--burni-listbox-max, 15.5rem)"
            viewportRef={scrollerRef}
            viewportProps={machinePart(
            // Zag hides its content the moment it closes; the rows stay while the panel leaves.
              contentMergedProps,
              'burni-listbox__scroller',
              styles.listboxScroller,
              surface.scrollEdges,
            )}
          >
            {loading !== undefined && (
              <div {...part('burni-listbox__loading', styles.listboxBusy)}>{loading}</div>
            )}
            {loading === undefined && drawn && (list.window.active
              ? (
                  <div
                    {...sizerProps}
                  >
                    {list.window.items
                      .map((virtual) => {
                        const row = list.rows[virtual.index];

                        invariant(row !== undefined, 'The window only indexes rows it was given.');

                        const rowProps = part('burni-listbox__row', styles.virtualRow, styles.rowOffset(virtual.start));

                        return (
                          <div
                            key={virtual.key}
                            data-index={virtual.index}
                            ref={list.window.measure}
                            {...rowProps}
                          >
                            {renderRow(row)}
                          </div>
                        );
                      })}
                  </div>
                )
              : list.rows
                  .map((row) => {
                    return <Fragment key={row.key}>{renderRow(row)}</Fragment>;
                  }))}
            {children}
          </ScrollArea>
        </div>
      </div>
    </div>,
  );
};
