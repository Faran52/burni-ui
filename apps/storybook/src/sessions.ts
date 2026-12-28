import { AGENT_NAMES } from './constants.ts';

export interface Session {
  readonly id: string;
  readonly agent: string;
  readonly turns: number;
  readonly cost: string;
  readonly seen: string;
  readonly state: 'ok' | 'warn' | 'error';
  readonly children?: readonly Session[] | undefined;
}

const STATES = [
  'ok',
  'warn',
  'error',
] as const;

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

const MANY = 5000;

// Coprime steps over each range, so a long list looks varied and never changes between runs.
const TURNS = {
  step: 37,
  below: 2400,
};
const DOLLARS = {
  step: 13,
  below: 900,
};
const CENTS = {
  step: 7,
  below: 90,
};
const DAYS = 28;

export const MANY_SESSIONS: readonly Session[] = Array.from({ length: MANY }, (_, i) => {
  const turns = (i * TURNS.step) % TURNS.below;
  const dollars = String(((i * DOLLARS.step) % DOLLARS.below) + 1);
  const cents = String((i * CENTS.step) % CENTS.below).padStart(2, '0');
  const day = String((i % DAYS) + 1).padStart(2, '0');
  const session: Session = {
    id: `s${String(i)}`,
    agent: `${AGENT_NAMES[i % AGENT_NAMES.length] ?? 'Agent'} #${String(i)}`,
    turns,
    cost: `$${dollars}.${cents}`,
    seen: `2026-09-${day}`,
    state: STATES[i % STATES.length] ?? 'ok',
  };

  return session;
});
