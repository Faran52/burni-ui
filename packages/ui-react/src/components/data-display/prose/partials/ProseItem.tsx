import {
  cx,
  part,
  proseStyles as styles,
} from '@burni-ui/design';
import {
  createContext,
  type FC,
  use,
  useId,
} from 'react';

import type { ProseElementProps } from './proseElement.tsx';

const TASK = 'task-list-item';

const ItemContext = createContext<string | undefined>(undefined);

export const ProseItem: FC<ProseElementProps> = ({
  children,
  className,
  id,
}) => {
  const ownId = useId();
  const itemId = id ?? ownId;
  const task = className?.includes(TASK) === true;
  const itemProps = part(cx('burni-prose__li', className), styles.item, task && styles.task);

  return (
    <ItemContext value={itemId}>
      <li id={itemId} {...itemProps}>{children}</li>
    </ItemContext>
  );
};

// Markdown gives a task no label, so its line is the name of its box.
export const ProseCheck: FC<ProseElementProps> = ({ checked }) => {
  const itemId = use(ItemContext);

  return (
    <input
      type="checkbox"
      checked={checked}
      disabled
      aria-labelledby={itemId}
      {...part('burni-prose__input', styles.check)}
    />
  );
};
