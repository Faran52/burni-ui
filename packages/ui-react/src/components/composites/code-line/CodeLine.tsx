import {
  codeLineStyles as styles,
  cx,
  part,
  passthrough,
} from '@linteljs/ui';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC } from 'react';

export interface CodeLineProps extends PassthroughProps {
  // A string, never children: whitespace is the content here, and JSX eats it.
  readonly text: string;
  readonly className?: string | undefined;
}

export const CodeLine: FC<CodeLineProps> = ({
  text,
  className,
  ...rest
}) => {
  return (
    <pre
      {...passthrough(rest)}
      {...part(cx('lnt-code-line', className), styles.root)}
    >
      {text}
    </pre>
  );
};
