import {
  part,
  proseStyles as styles,
  reset,
} from '@burni-ui/design';
import { useScrollTabIndex } from '@hooks/useScrollTabIndex.ts';
import { type FC, useRef } from 'react';

import type { ProseElementProps } from './proseElement.tsx';

export const ProseTable: FC<ProseElementProps> = ({ children }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollTabIndex = useScrollTabIndex(scrollRef);

  return (
    <div
      ref={scrollRef}
      tabIndex={scrollTabIndex}
      {...part('burni-prose__scroll', reset.focusRing, styles.block, styles.scroll)}
    >
      <table {...part('burni-prose__table', styles.table)}>{children}</table>
    </div>
  );
};
