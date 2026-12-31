import {
  code as codeStyles,
  codeLineStyles,
  codeWellMarker as wellMarker,
  outputBlockStyles as styles,
  part,
  reset,
} from '@burni-ui/design';
import { useScrollTabIndex } from '@hooks/useScrollTabIndex.ts';
import {
  type FC,
  type ReactNode,
  useRef,
} from 'react';

import { Clipboard } from '../../../general/clipboard/Clipboard.tsx';

export interface OutputContentProps {
  readonly children: ReactNode;
  readonly copyText: string;
  readonly maxHeight: string;
  readonly copyLabel: string | undefined;
  readonly copiedLabel: string | undefined;
}

export const OutputContent: FC<OutputContentProps> = ({
  children,
  copyText,
  maxHeight,
  copyLabel,
  copiedLabel,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const scrollTabIndex = useScrollTabIndex(contentRef);

  const contentPart = part(
    'burni-output-block__content',
    reset.focusRing,
    codeStyles.text,
    codeLineStyles.text,
    codeLineStyles.bound(maxHeight),
    styles.content,
  );

  return (
    <div {...part('burni-output-block__well', wellMarker, codeStyles.well, codeLineStyles.root)}>
      <div
        ref={contentRef}
        tabIndex={scrollTabIndex}
        {...contentPart}
      >
        {/* One child of the scroller, whose growth `useOverflow` can watch. */}
        <div>{children}</div>
      </div>
      <div {...part('burni-output-block__copy', codeStyles.copy, codeLineStyles.copy)}>
        <Clipboard
          value={copyText}
          copyLabel={copyLabel}
          copiedLabel={copiedLabel}
        />
      </div>
    </div>
  );
};
