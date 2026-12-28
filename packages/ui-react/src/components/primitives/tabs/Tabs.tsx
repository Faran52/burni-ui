import {
  cx,
  part,
  passthrough,
  reset,
  tabsStyles as styles,
  track,
} from '@linteljs/design';
import { normalizeProps } from '@zag-js/react';
import * as tabs from '@zag-js/tabs';
import {
  createContext,
  use,
  useId,
} from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { useMachine } from '@hooks/useMachine.ts';
import { useMaterialTier } from '@primitives/material/Material.tsx';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export type TabsApi = tabs.Api;

export interface TabItem {
  readonly value: string;
  readonly label: string;
  readonly icon?: ReactNode | undefined;
  readonly disabled?: boolean | undefined;
}

export interface TabsProps extends PassthroughProps {
  readonly items: readonly TabItem[];
  // Controlled, and always one of them.
  readonly value: string;
  readonly onChange: (value: string) => void;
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
  onChange,
  label,
  iconOnly = false,
  orientation = 'horizontal',
  activationMode = 'automatic',
  children,
  className,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  const service = useMachine(tabs.machine, {
    id,
    value,
    orientation,
    activationMode,
    // The machine owns the list's accessible name; set beside its props it is overwritten.
    translations: { listLabel: label },
    onValueChange: (details) => {
      onChange(details.value);
    },
  });
  const api = tabs.connect(service, normalizeProps);
  const vertical = orientation === 'vertical';

  return (
    <TabsContext value={api}>
      <div
        {...passthrough(rest)}
        {...machinePart(api.getRootProps(), cx('ljd-tabs', className), styles.root, vertical && styles.rootVertical)}
      >
        <div {...machinePart(api.getListProps(), 'ljd-tabs__list', track.root, vertical && track.rootVertical)}>
          {/*
            * One marker for the strip, so it slides between triggers rather than fading out here
            * and in again there. The machine measures the selected trigger, which is what Motion's
            * React-only `layoutId` used to do.
            */}
          <span
            {...machinePart(
              api.getIndicatorProps(),
              'ljd-tabs__indicator',
              track.marker,
              vertical && track.markerVertical,
              flat && track.markerFlat,
            )}
          />

          {items.map((item) => {
            return (
              <button
                key={item.value}
                {...machinePart(
                  api.getTriggerProps({
                    value: item.value,
                    disabled: item.disabled,
                  }),
                  'ljd-tabs__trigger',
                  reset.bareButton,
                  reset.focusRing,
                  track.item,
                  item.value === value && track.itemSelected,
                  item.disabled === true && track.itemDisabled,
                )}
              >
                {item.icon}
                <span {...part('ljd-tabs__label', iconOnly && reset.srOnly)}>{item.label}</span>
              </button>
            );
          })}
        </div>
        {children}
      </div>
    </TabsContext>
  );
};
