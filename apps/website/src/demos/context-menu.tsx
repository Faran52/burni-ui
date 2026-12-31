import { Card, ContextMenu } from '@burni-ui/react';
import { useState } from 'react';

const ITEMS = [
  {
    value: 'copy',
    label: 'Copy path',
  },
  {
    value: 'rename',
    label: 'Rename',
  },
  {
    value: 'delete',
    label: 'Delete',
    intent: 'destructive',
    group: 'Careful',
  },
] as const;

// Whatever it wraps answers a right click, or a long press on a touch screen.
export const Basic = () => {
  const [chosen, setChosen] = useState('');

  return (
    <ContextMenu
      label="Run actions"
      items={ITEMS}
      onSelect={setChosen}
    >
      <Card>{chosen === '' ? 'Right click this card.' : `You chose ${chosen}.`}</Card>
    </ContextMenu>
  );
};
