import {
  Button,
  Dialog,
  Menu,
} from '@burni-ui/react';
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

const ROWS = [{
  value: 'compact',
  label: 'Compact',
  group: 'Density',
}, {
  value: 'roomy',
  label: 'Roomy',
  group: 'Density',
}];

// A checked row is a state, not a command. Exclusive rows allow one at a time.
export const Checked = () => {
  const [density, setDensity] = useState('compact');
  const items = ROWS
    .map((row) => {
      const checked = row.value === density;

      const item = {
        ...row,
        checked,
        exclusive: true,
      };

      return item;
    });

  return (
    <Menu
      trigger="View"
      items={items}
      onSelect={setDensity}
    />
  );
};

const PEOPLE = [
  {
    value: 'viewer',
    label: 'Viewer',
    detail: 'Can read every run',
  },
  {
    value: 'editor',
    label: 'Editor',
    detail: 'Can start and stop runs',
  },
  {
    value: 'owner',
    label: 'Owner',
    detail: 'Only an owner can choose this',
    disabled: true,
  },
];

// A second line for what the label cannot say, and a row that cannot be chosen.
export const WithDetail = () => {
  const [role, setRole] = useState('viewer');
  return (
    <Menu
      trigger={`Role: ${role}`}
      items={PEOPLE}
      onSelect={setRole}
    />
  );
};

// A trigger without words needs a label.
export const IconTrigger = () => {
  const [chosen, setChosen] = useState('nothing');
  return (
    <Menu
      trigger="⋯"
      size="sm"
      variant="ghost"
      label={`More, last chosen ${chosen}`}
      items={ITEMS}
      onSelect={setChosen}
    />
  );
};

const FILE = [
  {
    value: 'copy',
    label: 'Copy path',
  },
  {
    value: 'details',
    label: 'Details…',
  },
];

// An item that needs more room opens a dialog, and focus comes back to the menu's button.
export const OpensDialog = () => {
  const [open, setOpen] = useState(false);

  const choose = (value: string) => {
    setOpen(value === 'details');
  };

  const hide = () => {
    setOpen(false);
  };

  return (
    <>
      <Menu
        trigger="File"
        items={FILE}
        onSelect={choose}
      />
      <Dialog
        open={open}
        onClose={hide}
        title="File details"
        footer={<Button variant="primary" onClick={hide}>Done</Button>}
      >
        Changed twice this week, last by Ada.
      </Dialog>
    </>
  );
};
