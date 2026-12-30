import {
  cx,
  reset,
  tabsStyles as styles,
} from '@burni-ui/design';
import { machinePart } from '@utils/propsUtils.ts';
import { invariant } from 'es-toolkit';

import { useTabs } from '../Tabs.tsx';

import type { FC, ReactNode } from 'react';

export interface TabsPanelProps {
  readonly value: string;
  readonly children: ReactNode;
  readonly className?: string | undefined;
}

export const TabsPanel: FC<TabsPanelProps> = ({
  value,
  children,
  className,
}) => {
  const api = useTabs();

  invariant(api !== null, 'TabsPanel must be rendered inside a <Tabs>.');

  const contentProps = machinePart(
    api.getContentProps({ value }),
    cx('burni-tabs__panel', className),
    reset.focusRing,
    styles.panel,
    api.turned,
  );

  return (
    <div
      {...contentProps}
    >
      {children}
    </div>
  );
};
