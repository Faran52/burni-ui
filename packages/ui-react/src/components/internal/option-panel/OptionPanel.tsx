import {
  part,
  popSurface,
  selectStyles as styles,
} from '@linteljs/ui';
import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
} from 'react';

import { GroupLabel, highlight } from '@utils/listUtils.tsx';
import { portal } from '@utils/portalUtils.tsx';
import { machinePart } from '@utils/propsUtils.ts';

import { Option } from '@internal/option/Option.tsx';

import type { OptionList, OptionRow } from '@hooks/useOptionList.ts';
import type { ListOption } from '@internal/option/Option.tsx';
import type { PropTypes } from '@zag-js/react';
import type {
  FC,
  ReactNode,
  Ref,
} from 'react';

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
  readonly ref: Ref<HTMLElement>;
  readonly mounted: boolean;
  readonly exiting: boolean;
  readonly flat: boolean;
  // Marks the matched run in each label, already lowered. Only a component owning an input passes one.
  readonly query?: string | undefined;
  // A first load: there is nothing to window yet, so this replaces the list. Same shape as Table.
  readonly loading?: ReactNode | undefined;
  // Rows the panel does not own: what was typed, or why the list is empty. Never virtualised.
  readonly children?: ReactNode | undefined;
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
  const lowered = query?.toLowerCase();
  const nodeRef = useRef<HTMLElement | null>(null);

  const { setScrollNode } = list;

  /**
   * The virtualizer observes the scroller once and caches its rect. Behind `hidden` that rect is
   * 0x0 and every range comes out empty, so it is handed the node only while the panel is open.
   * The setter, not the list: the list is a fresh object every render, and an effect that sets
   * state on every render of a component it re-renders does not terminate.
   */
  useEffect(() => {
    setScrollNode(mounted ? nodeRef.current : null);
  }, [mounted, setScrollNode]);

  // One renderer for both paths, so a plain list and a windowed one cannot drift apart.
  const renderRow = (row: OptionRow): ReactNode => {
    return row.kind === 'group'
      ? <GroupLabel label={row.label} />
      : (
          <Option
            as="div"
            label={row.item.label}
            labelNode={lowered === undefined ? undefined : highlight(row.item.label, lowered)}
            detail={row.item.detail}
            icon={row.item.icon}
            disabled={row.item.disabled}
            selectable
            rowProps={api.getItemProps({ item: row.item })}
            indicatorProps={api.getItemIndicatorProps({ item: row.item })}
          />
        );
  };

  // Stable, or React detaches and reattaches the node on every commit.
  const attach = useCallback((node: HTMLElement | null): void => {
    nodeRef.current = node;

    if (typeof ref === 'function') {
      ref(node);
    }
    else if (ref !== null) {
      ref.current = node;
    }
  }, [ref]);

  // A Card sets backdrop-filter, and a filter creates a stacking context no z-index and no
  // position:fixed escapes. Only leaving the subtree works.
  return portal(
    <div {...api.getPositionerProps()}>
      <div
        ref={attach}
        {...machinePart(
          api.getContentProps(),
          'lnt-listbox',
          ...popSurface(flat, exiting),
          styles.listbox,
          list.active && styles.listboxVirtual,
        )}
        hidden={!mounted}
      >
        {loading !== undefined && (
          <div {...part('lnt-listbox__loading', styles.listboxEmpty)}>{loading}</div>
        )}
        {loading === undefined && (list.active
          ? (
              <div
                {...part('lnt-listbox__sizer', styles.sizer)}
                style={{ height: `${String(list.virtualizer.getTotalSize())}px` }}
              >
                {list.virtualizer.getVirtualItems().map((virtual) => {
                  const row = list.rows[virtual.index];

                  return row === undefined
                    ? null
                    : (
                        <div
                          key={virtual.key}
                          data-index={virtual.index}
                          ref={list.virtualizer.measureElement}
                          {...part('lnt-listbox__row', styles.virtualRow)}
                          style={{ transform: `translateY(${String(virtual.start)}px)` }}
                        >
                          {renderRow(row)}
                        </div>
                      );
                })}
              </div>
            )
          : list.rows.map((row) => {
              return <Fragment key={row.key}>{renderRow(row)}</Fragment>;
            }))}
        {children}
      </div>
    </div>,
  );
};
