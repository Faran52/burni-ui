import type { FC } from 'react';

export type MarkName = 'search' | 'folder' | 'file' | 'terminal' | 'error' | 'warn';

export interface MarkProps {
  readonly name: MarkName;
}

// An SVG from assets drawn as a CSS mask, so it takes the colour of the text around it.
export const Mark: FC<MarkProps> = ({ name }) => {
  return <span className={`mark mark-${name}`} aria-hidden="true" />;
};
