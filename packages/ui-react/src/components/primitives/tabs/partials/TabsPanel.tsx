import { cx, tabsStyles as styles } from '@linteljs/design';
import { invariant } from 'es-toolkit';

import { machinePart } from '@utils/propsUtils.ts';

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

  return (
    <div
      {...machinePart(
        api.getContentProps({ value }),
        cx('ljd-tabs__panel', className),
        styles.panel,
      )}
    >
      {children}
    </div>
  );
};
