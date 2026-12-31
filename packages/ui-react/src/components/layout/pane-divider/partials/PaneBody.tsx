import { paneDividerStyles as styles, reset } from '@burni-ui/design';
import { useScrollTabIndex } from '@hooks/useScrollTabIndex.ts';
import { machinePart } from '@utils/propsUtils.ts';
import { mergeProps } from '@zag-js/react';
import {
  type FC,
  type ReactNode,
  useRef,
} from 'react';

export interface PaneBodyProps {
  readonly control: Parameters<typeof machinePart>[0];
  readonly shut: boolean;
  readonly children: ReactNode;
}

export const PaneBody: FC<PaneBodyProps> = ({
  control,
  shut,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const scrollTabIndex = useScrollTabIndex(ref);
  // Zag 1.50 cuts off what a pane is too short for.
  const scrolling = mergeProps(control, { style: { overflow: 'auto' } });

  const paneProps = machinePart(
    scrolling,
    'burni-panes__pane',
    reset.focusRing,
    styles.pane,
    // Out of sight is out of the tab order too.
    shut && styles.shut,
  );

  return (
    <div
      ref={ref}
      {...paneProps}
      tabIndex={scrollTabIndex}
    >
      {children}
    </div>
  );
};
