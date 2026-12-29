import {
  type CodeToken,
  part,
  syntax,
} from '@burni-ui/design';

import type { FC } from 'react';

export interface CodeTokensProps {
  readonly tokens: readonly CodeToken[];
}

export const CodeTokens: FC<CodeTokensProps> = ({ tokens }) => {
  return (
    <>
      {tokens
        .map((token, position) => {
          return token.kind === 'plain'
            ? token.text
            : (
                <span
                  key={`token:${String(position)}`}
                  data-token={token.kind}
                  {...part('burni-code-token', syntax[token.kind])}
                >
                  {token.text}
                </span>
              );
        })}
    </>
  );
};
