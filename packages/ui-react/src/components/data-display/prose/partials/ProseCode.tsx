import {
  code as codeStyles,
  part,
  proseStyles as styles,
} from '@burni-ui/design';
import { type FC, isValidElement } from 'react';

import { CodeBlock } from '../../code-block/CodeBlock.tsx';

import type { ProseElementProps } from './proseElement.tsx';

const languageOf = (className: string | undefined): string | undefined => {
  return /language-(\S+)/.exec(className ?? '')?.[1];
};

// A fence arrives as a `code` in a `pre`. One a highlighter has been through is no longer text, and
// is left as it drew it.
export const ProseCode: FC<ProseElementProps> = ({ children }) => {
  if (isValidElement<ProseElementProps>(children) && typeof children.props.children === 'string') {
    const { children: code, className } = children.props;

    return (
      <div {...part('burni-prose__pre', styles.block)}>
        <CodeBlock code={code} language={languageOf(className)} />
      </div>
    );
  }

  return (
    <pre {...part('burni-prose__pre', codeStyles.well, codeStyles.text, styles.block, styles.pre)}>
      {children}
    </pre>
  );
};
