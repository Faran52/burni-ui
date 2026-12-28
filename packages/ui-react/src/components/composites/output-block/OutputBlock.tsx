import {
  cx,
  outputBlockStyles as styles,
  part,
  passthrough,
} from '@linteljs/design';

import { Eyebrow } from '@primitives/eyebrow/Eyebrow.tsx';

import { CodeLine } from '@composites/code-line/CodeLine.tsx';

import type { PassthroughProps } from '@linteljs/design';
import type { FC } from 'react';

export interface OutputBlockProps extends PassthroughProps {
  // Already in the reader's language: "output", "stderr", "result".
  readonly label: string;
  readonly text: string;
  // The block scrolls, never the page: a payload that pushes the rest off screen is read nowhere.
  readonly maxHeight?: string | undefined;
  // The kit's own wording is English, and this is how a caller replaces it.
  readonly formatLength?: ((chars: number) => string)
    | undefined;
  readonly className?: string | undefined;
}

// Past this the tail never reaches the DOM, and the label still counts the whole text.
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
      {...part(cx('ljd-output-block', className))}
    >
      <Eyebrow size="figure" className="ljd-output-block__label">
        {label}
        {' · '}
        {length}
      </Eyebrow>
      <div {...part('ljd-output-block__body', styles.body)}>
        <CodeLine text={body} maxHeight={maxHeight} />
      </div>
    </div>
  );
};
