import {
  code as codeStyles,
  codeLines,
  codeLineStyles as styles,
  cx,
  part,
  passthrough,
  reset,
} from '@linteljs/design';
import {
  Fragment,
  useMemo,
  useRef,
} from 'react';

import { useScrollTabIndex } from '@hooks/useScrollTabIndex.ts';

import { Clipboard } from '@composites/clipboard/Clipboard.tsx';
import { CodeTokens } from '@internal';

import type { PassthroughProps } from '@linteljs/design';
import type { FC } from 'react';

export interface CodeLineProps extends PassthroughProps {
  // A string, never children: whitespace is the content here, and JSX eats it.
  readonly text: string;
  // Absent draws the text as it is, because output is not code.
  readonly language?: string | undefined;
  // Bounded, the text scrolls inside the well, so the well keeps its edge and its copy button.
  readonly maxHeight?: string | undefined;
  readonly copyLabel?: string | undefined;
  readonly copiedLabel?: string | undefined;
  readonly className?: string | undefined;
}

export const CodeLine: FC<CodeLineProps> = ({
  text,
  language,
  maxHeight,
  copyLabel,
  copiedLabel,
  className,
  ...rest
}) => {
  const textRef = useRef<HTMLPreElement>(null);
  const scrollTabIndex = useScrollTabIndex(textRef);
  const lines = useMemo(() => {
    return codeLines(text, language);
  }, [language, text]);

  return (
    <div
      data-language={language}
      {...passthrough(rest)}
      {...part(cx('ljd-code-line', className), codeStyles.well, styles.root)}
    >
      <pre
        ref={textRef}
        tabIndex={scrollTabIndex}
        {...part(
          'ljd-code-line__text',
          reset.focusRing,
          codeStyles.text,
          styles.text,
          maxHeight !== undefined && styles.bound(maxHeight),
        )}
      >
        {lines.map((line, index) => {
          return (
            <Fragment key={`line:${String(index)}`}>
              {index > 0 && '\n'}
              <CodeTokens tokens={line.tokens} />
            </Fragment>
          );
        })}
      </pre>
      <Clipboard
        value={text}
        copyLabel={copyLabel}
        copiedLabel={copiedLabel}
      />
    </div>
  );
};
