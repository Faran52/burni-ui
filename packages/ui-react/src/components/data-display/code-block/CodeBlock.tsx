import {
  code as codeStyles,
  codeBlockStyles as styles,
  type CodeLineMark,
  codeLines,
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
  useMemo,
  useRef,
} from 'react';

import { Clipboard } from '../../general/clipboard/Clipboard.tsx';

export interface CodeBlockProps extends PassthroughProps {
  readonly code: string;
  // Any alias a fence carries, `ts`, `sh` or `yml`. A language the kit does not know draws plain.
  readonly language?: string | undefined;
  // Unbounded by default: a program is read from the top, not scrolled through a window.
  readonly maxHeight?: string | undefined;
  readonly lineNumbers?: boolean | undefined;
  // One-based, like the numbers in the gutter.
  readonly highlightLines?: readonly number[] | undefined;
  readonly addedLines?: readonly number[] | undefined;
  readonly removedLines?: readonly number[] | undefined;
  readonly copyLabel?: string | undefined;
  readonly copiedLabel?: string | undefined;
  readonly className?: string | undefined;
}

const DIFF_SIGN: Readonly<Record<CodeLineMark, string>> = {
  added: '+',
  removed: '−',
  highlighted: '',
};

const LINE_LOOK = {
  added: codeStyles.added,
  removed: codeStyles.removed,
  highlighted: styles.highlighted,
} as const;

export const CodeBlock: FC<CodeBlockProps> = ({
  code,
  language,
  maxHeight,
  lineNumbers = false,
  highlightLines,
  addedLines,
  removedLines,
  copyLabel,
  copiedLabel,
  className,
  ...rest
}) => {
  const bodyRef = useRef<HTMLPreElement>(null);
  const scrollTabIndex = useScrollTabIndex(bodyRef);
  const lines = useMemo(() => {
    return codeLines(code, language, {
      highlighted: highlightLines,
      added: addedLines,
      removed: removedLines,
    });
  }, [
    addedLines,
    code,
    highlightLines,
    language,
    removedLines,
  ]);
  const signs = (addedLines?.length ?? 0) + (removedLines?.length ?? 0) > 0;

  const bare = language === undefined;
  const rootProps = part(cx('burni-code-block', className), wellMarker, codeStyles.well, codeStyles.mixed, styles.root);

  return (
    <div
      data-language={language}
      {...passthrough(rest)}
      {...rootProps}
    >
      <div {...part('burni-code-block__head', styles.head, bare && styles.headBare)}>
        {!bare && (
          <span {...part('burni-code-block__language', styles.language)}>{language}</span>
        )}
        <div {...part('burni-code-block__copy', codeStyles.copy, bare && styles.copyBare)}>
          <Clipboard
            value={code}
            copyLabel={copyLabel}
            copiedLabel={copiedLabel}
          />
        </div>
      </div>
      <pre
        ref={bodyRef}
        dir="ltr"
        tabIndex={scrollTabIndex}
        {...part(
          'burni-code-block__body',
          reset.focusRing,
          codeStyles.text,
          styles.body,
          maxHeight !== undefined && styles.bound(maxHeight),
        )}
      >
        <code {...part('burni-code-block__code', styles.code)}>
          {lines
            .map((line, index) => {
              return (
                <span
                  key={`line:${String(index)}`}
                  data-mark={line.mark}
                  {...part(
                    'burni-code-block__line',
                    styles.line,
                    bare && styles.lineBare,
                    line.mark !== undefined && codeStyles.marked,
                    line.mark !== undefined && LINE_LOOK[line.mark],
                  )}
                >
                  {lineNumbers && (
                    <span aria-hidden="true" {...part('burni-code-block__number', styles.number)}>
                      {index + 1}
                    </span>
                  )}
                  {signs && (
                    <span
                      aria-hidden="true"
                      {...part(
                        'burni-code-block__diff-sign',
                        styles.diffSign,
                        line.mark === 'added' && codeStyles.addedSign,
                        line.mark === 'removed' && codeStyles.removedSign,
                      )}
                    >
                      {line.mark === undefined ? '' : DIFF_SIGN[line.mark]}
                    </span>
                  )}
                  <span {...part('burni-code-block__text', styles.text)}>
                    <CodeTokens tokens={line.tokens} />
                  </span>
                </span>
              );
            })}
        </code>
      </pre>
    </div>
  );
};
