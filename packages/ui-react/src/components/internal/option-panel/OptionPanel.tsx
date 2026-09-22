import {
  part,
  popSurface,
  selectStyles as styles,
} from '@linteljs/ui';
import { Fragment } from 'react';

import {
  groupBoundaries,
  GroupLabel,
  highlight,
} from '@utils/listUtils.tsx';
import { portal } from '@utils/portalUtils.tsx';

import { Option } from '@internal/option/Option.tsx';

import type { ListOption } from '@internal/option/Option.tsx';
import type { PropTypes } from '@zag-js/react';
import type {
  FC,
  ReactNode,
  Ref,
} from 'react';

/**
 * The slice of a select or combobox api this needs, so one panel serves both machines.
 *
 * Structural rather than a union of the two: the getters agree on shape, and naming either
 * machine here would make the internal depend on which composite rendered it.
 */
export interface OptionPanelApi {
  readonly getPositionerProps: () => PropTypes['element'];
  readonly getContentProps: () => PropTypes['element'];
  readonly getItemProps: (props: { item: ListOption }) => PropTypes['element'];
  readonly getItemIndicatorProps: (props: { item: ListOption }) => PropTypes['element'];
}

export interface OptionPanelProps {
  readonly api: OptionPanelApi;
  readonly options: readonly ListOption[];
  readonly ref: Ref<HTMLUListElement>;
  readonly mounted: boolean;
  readonly exiting: boolean;
  readonly flat: boolean;
  // Marks the matched run in each label. Only a component that owns an input passes one.
  readonly query?: string | undefined;
  // Rows the panel does not own: what was typed, or why the list is empty.
  readonly children?: ReactNode | undefined;
}

/**
 * The listbox both Select and Autocomplete drop onto the page.
 *
 * One element, not a wrapper plus a list: Zag puts `hidden` and `data-side` on whatever takes
 * `getContentProps`, so a decorative wrapper around it is a panel that never hides, and the glass
 * stays floating over the page after the list has gone.
 */
export const OptionPanel: FC<OptionPanelProps> = ({
  api,
  options,
  ref,
  mounted,
  exiting,
  flat,
  query,
  children,
}) => {
  // A Card sets backdrop-filter, and a filter creates a stacking context no z-index and no
  // position:fixed escapes. Only leaving the subtree works.
  return portal(
    <div {...api.getPositionerProps()}>
      <ul
        ref={ref}
        {...api.getContentProps()}
        hidden={!mounted}
        {...part('lnt-listbox', ...popSurface(flat, exiting), styles.listbox)}
      >
        {groupBoundaries(options).map(({
          item,
          group,
          startsGroup,
        }) => {
          return (
            <Fragment key={item.value}>
              {startsGroup && group !== undefined && <GroupLabel label={group} />}
              <Option
                label={item.label}
                labelNode={query === undefined ? undefined : highlight(item.label, query)}
                detail={item.detail}
                icon={item.icon}
                disabled={item.disabled}
                selectable
                rowProps={api.getItemProps({ item })}
                indicatorProps={api.getItemIndicatorProps({ item })}
              />
            </Fragment>
          );
        })}
        {children}
      </ul>
    </div>,
  );
};
