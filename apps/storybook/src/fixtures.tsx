import { Status } from '@linteljs/ui-react';

import type {
  Column,
  ListOption,
  MenuItem,
  Tone,
} from '@linteljs/ui-react';
import type { FC, ReactNode } from 'react';

export interface Session {
  readonly id: string;
  readonly agent: string;
  readonly turns: number;
  readonly cost: string;
  readonly seen: string;
  readonly state: 'ok' | 'warn' | 'error';
  readonly children?: readonly Session[] | undefined;
}

interface MarkProps {
  readonly children: ReactNode;
}

export const AGENTS: readonly ListOption[] = [
  {
    value: 'cc',
    label: 'Claude Code',
    detail: 'Anthropic',
    group: 'Agents',
  },
  {
    value: 'cx',
    label: 'Codex',
    detail: 'OpenAI',
    group: 'Agents',
  },
  {
    value: 'gm',
    label: 'Gemini CLI',
    detail: 'Google',
    group: 'Agents',
    disabled: true,
  },
  {
    value: 'zed',
    label: 'Zed',
    detail: 'Zed Industries',
    group: 'Editors',
  },
  {
    value: 'cu',
    label: 'Cursor',
    detail: 'Anysphere',
    group: 'Editors',
  },
  {
    value: 'co',
    label: 'Continue',
    detail: 'Continue Dev',
    group: 'Editors',
  },
];

const NAMES = ['Claude Code', 'Codex', 'Cursor', 'Zed', 'Aider', 'Continue'];
const STATES = ['ok', 'warn', 'error'] as const;

export const MANY_OPTIONS: readonly ListOption[] = Array.from({ length: 5000 }, (_, i) => {
  const name = NAMES[Math.floor(i / 834) % NAMES.length] ?? 'Agent';

  return {
    value: `o${String(i)}`,
    label: `${name} session ${String(i)}`,
    detail: `${String((i * 37) % 2400)} turns`,
    group: name,
  };
});

export const SESSIONS: readonly Session[] = [
  {
    id: 'cc',
    agent: 'Claude Code',
    turns: 1284,
    cost: '$412.90',
    seen: '2026-09-22',
    state: 'ok',
    children: [
      {
        id: 'cc-1',
        agent: 'Refactor the settings panel',
        turns: 48,
        cost: '$3.40',
        seen: '09:14',
        state: 'ok',
      },
      {
        id: 'cc-2',
        agent: 'Port the design system',
        turns: 211,
        cost: '$18.02',
        seen: '11:37',
        state: 'warn',
      },
    ],
  },
  {
    id: 'cx',
    agent: 'Codex',
    turns: 337,
    cost: '$88.14',
    seen: '2026-09-21',
    state: 'warn',
  },
  {
    id: 'cu',
    agent: 'Cursor',
    turns: 96,
    cost: '$12.80',
    seen: '2026-09-19',
    state: 'error',
  },
];

export const MANY_SESSIONS: readonly Session[] = Array.from({ length: 5000 }, (_, i) => {
  return {
    id: `s${String(i)}`,
    agent: `${NAMES[i % NAMES.length] ?? 'Agent'} #${String(i)}`,
    turns: (i * 37) % 2400,
    cost: `$${String(((i * 13) % 900) + 1)}.${String((i * 7) % 90).padStart(2, '0')}`,
    seen: `2026-09-${String((i % 28) + 1).padStart(2, '0')}`,
    state: STATES[i % 3] ?? 'ok',
  };
});

const STATE_TONE: Readonly<Record<Session['state'], Tone>> = {
  ok: 'success',
  warn: 'warn',
  error: 'error',
};

const STATE_WORD: Readonly<Record<Session['state'], string>> = {
  ok: 'Indexed',
  warn: 'Partial',
  error: 'Failed',
};

export const COLUMNS: readonly Column<Session>[] = [
  {
    key: 'agent',
    header: 'Agent',
    sortable: true,
    resizable: true,
    width: '16rem',
    render: (row) => {
      return row.agent;
    },
  },
  {
    key: 'turns',
    header: 'Turns',
    align: 'end',
    sortable: true,
    variant: 'figure',
    width: '7rem',
    render: (row) => {
      return row.turns.toLocaleString();
    },
  },
  {
    key: 'cost',
    header: 'Cost',
    align: 'end',
    variant: 'figure',
    width: '7rem',
    render: (row) => {
      return row.cost;
    },
  },
  {
    key: 'seen',
    header: 'Last seen',
    variant: 'literal',
    width: '9rem',
    render: (row) => {
      return row.seen;
    },
  },
  {
    key: 'state',
    header: 'State',
    width: '8rem',
    render: (row) => {
      return <Status tone={STATE_TONE[row.state]}>{STATE_WORD[row.state]}</Status>;
    },
  },
];

export const MENU_ITEMS: readonly MenuItem[] = [
  {
    value: 'newest',
    label: 'Newest first',
    checked: true,
    exclusive: true,
    group: 'Order',
  },
  {
    value: 'oldest',
    label: 'Oldest first',
    checked: false,
    exclusive: true,
    group: 'Order',
  },
  {
    value: 'errors',
    label: 'Errors only',
    checked: true,
    group: 'Filter',
  },
  {
    value: 'mine',
    label: 'Mine only',
    checked: false,
    group: 'Filter',
  },
  {
    value: 'stale',
    label: 'Stale only',
    disabled: true,
    group: 'Filter',
  },
  {
    value: 'export',
    label: 'Export',
    group: 'Actions',
    items: [
      {
        value: 'json',
        label: 'JSON',
        hint: '⌘J',
      },
      {
        value: 'csv',
        label: 'CSV',
        hint: '⌘E',
      },
    ],
  },
  {
    value: 'delete',
    label: 'Delete all',
    intent: 'destructive',
    group: 'Actions',
  },
];

export const BARS = [
  {
    key: 'cc',
    label: 'claude-code',
    value: 1284,
    trailing: '62%',
  },
  {
    key: 'cx',
    label: 'codex',
    value: 337,
    trailing: '17%',
  },
  {
    key: 'cu',
    label: 'cursor',
    value: 96,
    trailing: '5%',
  },
  {
    key: 'zd',
    label: 'zed',
    value: 42,
    trailing: '2%',
  },
];

export const SearchMark: FC = () => {
  return (
    <svg
      viewBox="0 0 24 24"
      width="13"
      height="13"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle
        cx="11"
        cy="11"
        r="7"
      />
      <path d="m20 20-3.2-3.2" />
    </svg>
  );
};

export const FolderMark: FC = () => {
  return (
    <svg
      viewBox="0 0 24 24"
      width="13"
      height="13"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    </svg>
  );
};

const Mark: FC<MarkProps> = ({ children }) => {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
};

export const FileMark: FC = () => {
  return (
    <Mark>
      <path d="M4 5h11l5 5v9H4z" />
      <path d="M15 5v5h5" />
    </Mark>
  );
};

export const TerminalMark: FC = () => {
  return (
    <Mark>
      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="2"
      />
      <path d="M7 9l3 3-3 3M13 15h4" />
    </Mark>
  );
};

export const ErrorMark: FC = () => {
  return (
    <Mark>
      <circle
        cx="12"
        cy="12"
        r="9"
      />
      <path d="M15 9l-6 6M9 9l6 6" />
    </Mark>
  );
};

export const WarnMark: FC = () => {
  return (
    <Mark>
      <path d="M12 9v4M12 17h.01" />
      <path d="M10.3 3.9 2.6 17a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
    </Mark>
  );
};

export const formatCount = (value: number): string => {
  return value.toLocaleString();
};
