import {
  codeBlockStyles as styles,
  cx,
  part,
  passthrough,
} from '@linteljs/ui';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC } from 'react';

export interface CodeBlockProps extends PassthroughProps {
  readonly code: string;
  // Named on the block and on the element, so a highlighter has something to attach to. Absent
  // draws no caption.
  readonly language?: string | undefined;
  // Unbounded by default: a program is read from the top, not scrolled through a window.
  readonly maxHeight?: string | undefined;
  readonly className?: string | undefined;
}

export const CodeBlock: FC<CodeBlockProps> = ({
  code,
  language,
  maxHeight,
  className,
  ...rest
}) => {
  return (
    <div
      data-language={language}
      {...passthrough(rest)}
      {...part(cx('lnt-code-block', className), styles.root)}
    >
      {language !== undefined && (
        <div {...part('lnt-code-block__head', styles.head)}>{language}</div>
      )}
      <pre
        {...part(
          'lnt-code-block__body',
          styles.body,
          maxHeight !== undefined && styles.bound(maxHeight),
        )}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
};
