import {
  cx,
  part,
  reset,
  type StyleArg,
} from '@burni-ui/design';
import { omit } from 'es-toolkit';
import {
  type AllHTMLAttributes,
  createElement,
  type FC,
} from 'react';

export interface ProseElementProps extends AllHTMLAttributes<HTMLElement> {
  // The parser's own record of the element, which is not for the page.
  readonly node?: unknown;
}

// The heading over the footnotes comes with this class, and is for a screen reader alone.
const UNSEEN = 'sr-only';

export const proseElement = (tag: string, ...look: readonly StyleArg[]): FC<ProseElementProps> => {
  const ProseElement: FC<ProseElementProps> = (props) => {
    const { className } = props;
    const unseen = className === UNSEEN;
    const own = omit(props, ['node', 'className']);
    const drawn = part(cx(`burni-prose__${tag}`, className), ...look, unseen && reset.srOnly);

    return createElement(tag, {
      ...own,
      ...drawn,
    });
  };

  return ProseElement;
};
