import {
  code as codeStyles,
  codeLines,
  codeLineStyles as styles,
  codeWellMarker as wellMarker,
  cx,
  part,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { useScrollTabIndex } from '@hooks/useScrollTabIndex.ts';
import { CodeTokens } from '@internal';
import {
  type FC,
  Fragment,
  useMemo,
  useRef,
} from 'react';

import { Clipboard } from '../../general/clipboard/Clipboard.tsx';

export interface CodeLineProps extends PassthroughProps {
  // A string, never children: whitespace is the content here, and JSX eats it.
  readonly text: string;
  // Absent draws the text as it is, because output is not code.
  readonly language?: string | undefined;
  // Bounded, the text scrolls inside the well, so the well keeps its edge and its copy button.
  readonly maxHeight?: string | undefined;
  // What the copy button takes, where the text drawn is only a part of it.
  readonly copyText?: string | undefined;
  readonly copyLabel?: string | undefined;
  readonly copiedLabel?: string | undefined;
  readonly className?: string | undefined;
}

export const CodeLine: FC<CodeLineProps> = ({
  text,
  language,
  maxHeight,
  copyText = text,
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

  const rootProps = part(cx('burni-code-line', className), wellMarker, codeStyles.well, styles.root);

  return (
    <div
      data-language={language}
      {...passthrough(rest)}
      {...rootProps}
    >
      <pre
        ref={textRef}
        dir={language === undefined ? 'auto' : 'ltr'}
        tabIndex={scrollTabIndex}
        {...part(
          'burni-code-line__text',
          reset.focusRing,
          codeStyles.text,
          styles.text,
          maxHeight !== undefined && styles.bound(maxHeight),
        )}
      >
        {lines
          .map((line, index) => {
            return (
              <Fragment key={`line:${String(index)}`}>
                {index > 0 && '\n'}
                <CodeTokens tokens={line.tokens} />
              </Fragment>
            );
          })}
      </pre>
      <div {...part('burni-code-line__copy', codeStyles.copy, styles.copy)}>
        <Clipboard
          value={copyText}
          copyLabel={copyLabel}
          copiedLabel={copiedLabel}
        />
      </div>
    </div>
  );
};
