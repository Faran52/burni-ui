import { popSurface, selectStyles as styles } from '@linteljs/ui';
import { Fragment, useMemo } from 'react';

import {
  groupBoundaries,
  GroupLabel,
  highlight,
} from '@utils/listUtils.tsx';
import { portal } from '@utils/portalUtils.tsx';
import { machinePart } from '@utils/propsUtils.ts';

import { Option } from '@internal/option/Option.tsx';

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
  const lowered = query?.toLowerCase();
  const grouped = useMemo(() => {
    return groupBoundaries(options);
  }, [options]);

  // A Card sets backdrop-filter, and a filter creates a stacking context no z-index and no
  // position:fixed escapes. Only leaving the subtree works.
  return portal(
    <div {...api.getPositionerProps()}>
      <ul
        ref={ref}
        {...machinePart(api.getContentProps(), 'lnt-listbox', ...popSurface(flat, exiting), styles.listbox)}
        hidden={!mounted}
      >
        {grouped.map(({
          item,
          group,
          startsGroup,
        }) => {
          return (
            <Fragment key={item.value}>
              {startsGroup && group !== undefined && <GroupLabel label={group} />}
              <Option
                label={item.label}
                labelNode={lowered === undefined ? undefined : highlight(item.label, lowered)}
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
