import { Menu } from '@burni-ui/react';
import { useState } from 'react';

const ITEMS = [
  {
    value: 'rename',
    label: 'Rename',
    hint: 'F2',
  },
  {
    value: 'duplicate',
    label: 'Duplicate',
  },
  {
    value: 'delete',
    label: 'Delete',
    intent: 'destructive',
    group: 'Careful',
  },
] as const;

const NESTED = [
  {
    value: 'link',
    label: 'Copy link',
  },
  {
    value: 'export',
    label: 'Export as',
    items: [
      {
        value: 'pdf',
        label: 'PDF',
      },
      {
        value: 'csv',
        label: 'CSV',
      },
    ],
  },
];

// Groups, shortcuts and a destructive item, all as data.
export const Basic = () => {
  const [chosen, setChosen] = useState('');

  return (
    <>
      <Menu
        trigger="Actions"
        items={ITEMS}
        onSelect={setChosen}
      />
      <p>{chosen === '' ? 'Nothing chosen yet.' : `You chose ${chosen}.`}</p>
    </>
  );
};

// An item with items of its own opens beside its parent.
export const Submenu = () => {
  const [chosen, setChosen] = useState('link');

  return (
    <Menu
      trigger="Share"
      items={NESTED}
      onSelect={setChosen}
      label={`Share, last used ${chosen}`}
    />
  );
};
