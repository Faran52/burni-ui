import {
  cx,
  outputBlockStyles as styles,
  part,
  passthrough,
} from '@linteljs/ui';

import { CodeLine } from '@primitives/code-line/CodeLine.tsx';
import { Eyebrow } from '@primitives/eyebrow/Eyebrow.tsx';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC } from 'react';

export interface OutputBlockProps extends PassthroughProps {
  // Already in the reader's language: "output", "stderr", "result".
  readonly label: string;
  readonly text: string;
  readonly maxHeight?: string | undefined;
  // The kit's own wording is English. This is how a caller replaces it.
  readonly formatLength?: ((chars: number) => string)
    | undefined;
  readonly className?: string | undefined;
}

// Past this the tail never reaches the DOM. The label still carries the true length, so a payload
// nobody can read is still a payload somebody can measure.
const MAX_BODY_CHARS = 20_000;

export const OutputBlock: FC<OutputBlockProps> = ({
  label,
  text,
  maxHeight = '20rem',
  formatLength,
  className,
  ...rest
}) => {
  const body = text.length > MAX_BODY_CHARS ? `${text.slice(0, MAX_BODY_CHARS)}\n…` : text;
  const length = formatLength?.(text.length) ?? `${text.length.toLocaleString()} chars`;

  return (
    <div
      {...passthrough(rest)}
      {...part(cx('lnt-output-block', className))}
    >
      <Eyebrow size="figure" className="lnt-output-block__label">
        {label}
        {' · '}
        {length}
      </Eyebrow>
      <div {...part('lnt-output-block__body', styles.body, styles.bound(maxHeight))}>
        <CodeLine text={body} />
      </div>
    </div>
  );
};
