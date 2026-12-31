import {
  cx,
  outputBlockStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';

import { CodeLine } from '../code-line/CodeLine.tsx';

import { OutputContent } from './partials/OutputContent.tsx';

import type { FC, ReactNode } from 'react';

export interface OutputBlockProps extends PassthroughProps {
  // Already in the reader's language: "output", "stderr", "result".
  readonly label: string;
  // What is counted and copied, and what is drawn where there are no children.
  readonly text: string;
  // Drawn in place of the text, such as rendered Markdown. Never clipped, so a caller cuts a long one.
  readonly children?: ReactNode;
  // The block scrolls, never the page: a payload that pushes the rest off screen is read nowhere.
  readonly maxHeight?: string | undefined;
  // The kit's own wording is English, and this is how a caller replaces it.
  readonly formatLength?: ((chars: number) => string)
    | undefined;
  readonly copyLabel?: string | undefined;
  readonly copiedLabel?: string | undefined;
  readonly className?: string | undefined;
}

// Past this the tail never reaches the DOM, and the label still counts the whole text.
const MAX_BODY_CHARS = 20_000;
// What is left of an emoji the cut went through.
const HALF_CHARACTER = /\p{Surrogate}$/u;

const clip = (text: string): string => {
  return `${text
    .slice(0, MAX_BODY_CHARS)
    .replace(HALF_CHARACTER, '')}\n…`;
};

const countChars = (count: number): string => {
  return `${count.toLocaleString()} ${count === 1 ? 'char' : 'chars'}`;
};

export const OutputBlock: FC<OutputBlockProps> = ({
  label,
  text,
  children,
  maxHeight = '20rem',
  formatLength = countChars,
  copyLabel,
  copiedLabel,
  className,
  ...rest
}) => {
  const body = text.length > MAX_BODY_CHARS ? clip(text) : text;
  const length = formatLength(text.length);

  const rootProps = part(cx('burni-output-block', className));

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      <span {...part('burni-output-block__label', styles.label)}>
        {label}
        {' · '}
        {length}
      </span>
      <div {...part('burni-output-block__body', styles.body)}>
        {children === undefined
          ? (
              <CodeLine
                text={body}
                copyText={text}
                maxHeight={maxHeight}
                copyLabel={copyLabel}
                copiedLabel={copiedLabel}
              />
            )
          : (
              <OutputContent
                copyText={text}
                maxHeight={maxHeight}
                copyLabel={copyLabel}
                copiedLabel={copiedLabel}
              >
                {children}
              </OutputContent>
            )}
      </div>
    </div>
  );
};
