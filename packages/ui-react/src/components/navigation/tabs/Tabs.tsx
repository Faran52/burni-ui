import {
  cx,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  type StyleArg,
  tabsStyles as styles,
  track,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { useTurn } from '@hooks/useTurn.ts';
import { machinePart } from '@utils/propsUtils.ts';
import { normalizeProps } from '@zag-js/react';
import * as tabs from '@zag-js/tabs';
import {
  createContext,
  type FC,
  type ReactNode,
  use,
  useId,
  useMemo,
} from 'react';

import { useMaterialTier } from '../../layout/material/Material.tsx';

import type { Props as MachineProps } from '@zag-js/tabs';

export interface TabsApi extends tabs.Api {
  // How the panel that is shown comes in.
  readonly turned: StyleArg;
}

export interface TabItem {
  readonly value: string;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly disabled?: boolean | undefined;
}

type Reshaped
  = | 'id'
    | 'composite'
    | 'dir'
    | 'ids'
    | 'defaultValue'
    | 'onValueChange'
    | 'translations'
    | 'value';

export interface TabsProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  readonly items: readonly TabItem[];
  // Controlled, and always one of them.
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  // Names the strip, so two on one page are distinguishable.
  readonly label: string;
  // The label stays the accessible name; only its text is hidden.
  readonly iconOnly?: boolean | undefined;
  readonly orientation?: 'horizontal' | 'vertical' | undefined;
  // Arrow keys move focus and selection together. Manual waits for Enter or Space.
  readonly activationMode?: 'automatic' | 'manual' | undefined;
  // The panels, as `TabsPanel` children. Selection without panels is a SegmentedControl.
  readonly children: ReactNode;
  readonly className?: string | undefined;
}

const TabsContext = createContext<TabsApi | null>(null);

export const useTabs = (): TabsApi | null => {
  return use(TabsContext);
};

export const Tabs: FC<TabsProps> = ({
  items,
  value,
  onValueChange,
  label,
  iconOnly = false,
  orientation = 'horizontal',
  activationMode = 'automatic',
  loopFocus = true,
  children,
  className,
  // The element's id, which the machine would otherwise take for its own.
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  const [machineProps, elementProps] = tabs.splitProps(rest);

  const service = useMachine(tabs.machine, {
    ...machineProps,
    id,
    ids: { root: elementId },
    value,
    orientation,
    activationMode,
    loopFocus,
    // The machine owns the list's accessible name; set beside its props it is overwritten.
    translations: { listLabel: label },
    onValueChange: (details) => {
      onValueChange(details.value);
    },
  });
  const place = items
    .findIndex((item) => {
      return item.value === value;
    });
  const turned = useTurn(place);
  const api = useMemo(() => {
    const machine = tabs.connect(service, normalizeProps);
    const turning: TabsApi = {
      ...machine,
      turned,
    };

    return turning;
  }, [service, turned]);
  const vertical = orientation === 'vertical';

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-tabs', className),
    styles.root,
    vertical && styles.rootVertical,
  );
  const listProps = machinePart(api.getListProps(), 'burni-tabs__list', track.root, vertical && track.rootVertical);
  const indicatorProps = machinePart(
    api.getIndicatorProps(),
    'burni-tabs__indicator',
    track.marker,
    vertical && track.markerVertical,
    flat && track.markerFlat,
  );

  return (
    <TabsContext value={api}>
      <div
        {...passthrough(elementProps)}
        {...rootProps}
      >
        <div {...listProps}>
          {/*
            * One marker for the strip, so it slides between triggers rather than fading out here
            * and in again there. The machine measures the selected trigger, which is what Motion's
            * React-only `layoutId` used to do.
            */}
          <span
            {...indicatorProps}
          />

          {items
            .map((item) => {
              const triggerProps = machinePart(
                api.getTriggerProps({
                  value: item.value,
                  disabled: item.disabled,
                }),
                'burni-tabs__trigger',
                reset.bareButton,
                reset.focusRing,
                track.item,
                item.value === value && track.itemSelected,
                item.disabled === true && track.itemDisabled,
              );

              return (
                <button
                  key={item.value}
                  type="button"
                  {...triggerProps}
                >
                  {item.icon}
                  <span {...part('burni-tabs__label', iconOnly && reset.srOnly)}>{item.label}</span>
                </button>
              );
            })}
        </div>
        {children}
      </div>
    </TabsContext>
  );
};
