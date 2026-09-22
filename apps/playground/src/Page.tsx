import type { CheckedState, SortState } from '@linteljs/ui-react';
import {
  Autocomplete,
  BarRow,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  Dialog,
  Disclosure,
  DisclosureCard,
  Input,
  Loader,
  Material,
  Menu,
  NativeSelect,
  Pagination,
  SegmentedControl,
  Select,
  Slider,
  Spinner,
  Stack,
  Status,
  Switch,
  Table,
  Tabs,
  TabsPanel,
  ToastProvider,
  useToast,
} from '@linteljs/ui-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { Column, ListOption, MaterialTier, MenuItem, RowRange } from '@linteljs/ui-react';
import type { ReactNode } from 'react';

interface Session {
  readonly id: string;
  readonly agent: string;
  readonly turns: number;
  readonly cost: string;
  readonly seen: string;
  readonly state: 'ok' | 'warn' | 'error';
  readonly children?: readonly Session[];
}

const ROWS: readonly Session[] = [
  {
    id: 'cc',
    agent: 'Claude Code',
    turns: 1284,
    cost: '$412.90',
    seen: '2026-09-22',
    state: 'ok',
    children: [
      { id: 'cc-1', agent: 'Refactor the settings panel', turns: 48, cost: '$3.40', seen: '09:14', state: 'ok' },
      { id: 'cc-2', agent: 'Port the design system', turns: 211, cost: '$18.02', seen: '11:37', state: 'warn' },
    ],
  },
  { id: 'cx', agent: 'Codex', turns: 337, cost: '$88.14', seen: '2026-09-21', state: 'warn' },
  { id: 'cu', agent: 'Cursor', turns: 96, cost: '$12.80', seen: '2026-09-19', state: 'error' },
];

const NAMES = ['Claude Code', 'Codex', 'Cursor', 'Zed', 'Aider', 'Continue'];
const STATES = ['ok', 'warn', 'error'] as const;

const BIG_SESSIONS: readonly Session[] = Array.from({ length: 5000 }, (_, i) => {
  return {
    id: `s${String(i)}`,
    agent: `${NAMES[i % NAMES.length] ?? 'Agent'} #${String(i)}`,
    turns: (i * 37) % 2400,
    cost: `$${String(((i * 13) % 900) + 1)}.${String((i * 7) % 90).padStart(2, '0')}`,
    seen: `2026-09-${String((i % 28) + 1).padStart(2, '0')}`,
    state: STATES[i % 3] ?? 'ok',
  };
});

const BIG_OPTIONS = Array.from({ length: 5000 }, (_, i) => {
  const name = NAMES[Math.floor(i / 834) % NAMES.length] ?? 'Agent';

  return {
    value: `o${String(i)}`,
    label: `${name} session ${String(i)}`,
    detail: `${String((i * 37) % 2400)} turns`,
    group: name,
  };
});

const AGENTS = [
  { value: 'cc', label: 'Claude Code', detail: 'Anthropic', group: 'Agents' },
  { value: 'cx', label: 'Codex', detail: 'OpenAI', group: 'Agents' },
  { value: 'zed', label: 'Zed', detail: 'Zed Industries', group: 'Editors' },
  { value: 'cu', label: 'Cursor', detail: 'Anysphere', group: 'Editors' },
];

const MENU: readonly MenuItem[] = [
  { value: 'newest', label: 'Newest first', checked: true, exclusive: true, group: 'Order' },
  { value: 'oldest', label: 'Oldest first', checked: false, exclusive: true, group: 'Order' },
  { value: 'errors', label: 'Errors only', checked: true, group: 'Filter' },
  { value: 'mine', label: 'Mine only', checked: false, group: 'Filter' },
  {
    value: 'export',
    label: 'Export',
    group: 'Actions',
    items: [
      { value: 'json', label: 'JSON', hint: '⌘J' },
      { value: 'csv', label: 'CSV', hint: '⌘E' },
    ],
  },
  { value: 'delete', label: 'Delete all', intent: 'destructive', group: 'Actions' },
];

const BARS = [
  { key: 'cc', label: 'claude-code', value: 1284, trailing: '62%' },
  { key: 'cx', label: 'codex', value: 337, trailing: '17%' },
  { key: 'cu', label: 'cursor', value: 96, trailing: '5%' },
];

const SearchMark = (): ReactNode => {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </svg>
  );
};

const TONE = { ok: 'success', warn: 'warn', error: 'error' } as const;

interface SectionProps {
  readonly title: string;
  readonly children: ReactNode;
}

// A window over a source that holds one page at a time: the table says which rows it is showing,
// those arrive a beat later, and the placeholders resolve into them.
const PagedSessions = ({ columns }: { readonly columns: readonly Column<Session>[] }): ReactNode => {
  const [held, setHeld] = useState<Record<number, Session>>({});
  const asked = useRef(new Set<number>());

  const fetchRange = (start: number, end: number): void => {
    const page = Math.floor(start / 50);
    const lastPage = Math.floor(end / 50);

    for (let p = page; p <= lastPage; p += 1) {
      if (asked.current.has(p)) continue;
      asked.current.add(p);
      setTimeout(() => {
        setHeld((was) => {
          const next = { ...was };
          for (let i = p * 50; i < (p + 1) * 50 && i < 5000; i += 1) {
            const row = BIG_SESSIONS[i];
            if (row !== undefined) next[i] = row;
          }
          return next;
        });
      }, 700);
    }
  };

  const rows = useMemo(() => {
    const top = Math.max(0, ...Object.keys(held).map(Number));
    return Array.from({ length: Object.keys(held).length === 0 ? 0 : top + 1 }, (_, i) => held[i]).filter((r) => r !== undefined);
  }, [held]);

  const rowKey = useCallback((row: Session) => row.id, []);
  const onRangeChange = useCallback(({ start, end }: RowRange) => { fetchRange(start, end); }, []);

  return (
    <Table
      columns={columns}
      async
      rows={rows}
      count={5000}
      rowKey={rowKey}
      onRangeChange={onRangeChange}
      maxHeight="26rem"
      layout="fixed"
    />
  );
};

const BigSelect = (): ReactNode => {
  const [value, setValue] = useState<string | null>(null);
  const [options, setOptions] = useState<readonly ListOption[]>([]);

  // Stands in for a backend: the options arrive a beat after the page does.
  useEffect(() => {
    const id = setTimeout(() => { setOptions(BIG_OPTIONS); }, 2500);

    return () => { clearTimeout(id); };
  }, []);

  return (
    <Select
      async
      label="Pick a session"
      options={options}
      value={value}
      onValueChange={setValue}
      loading={options.length === 0 ? <><Spinner size="sm" />Fetching sessions</> : undefined}
    />
  );
};

const BigAutocomplete = (): ReactNode => {
  const [value, setValue] = useState<string | null>(null);
  const [matches, setMatches] = useState(BIG_OPTIONS);
  const [loading, setLoading] = useState(false);
  const inFlight = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Stands in for a backend: the list is whatever the last response said it was.
  const search = (text: string): void => {
    if (inFlight.current !== null) clearTimeout(inFlight.current);
    setLoading(true);
    inFlight.current = setTimeout(() => {
      setMatches(BIG_OPTIONS.filter((o) => o.label.toLowerCase().includes(text.toLowerCase())));
      setLoading(false);
    }, 600);
  };

  return (
    <Autocomplete
      async
      label="Find a session"
      options={matches}
      value={value}
      onValueChange={setValue}
      onInputChange={search}
      loading={loading}
      placeholder="Type to search 5,000"
    />
  );
};

const Section = ({ title, children }: SectionProps): ReactNode => {
  return (
    <Card title={title}>
      <Stack>{children}</Stack>
    </Card>
  );
};

const Toasts = (): ReactNode => {
  const toast = useToast();

  return (
    <div className="row">
      <Button onClick={() => {
        toast.push({ text: 'Session archived', detail: '1,284 turns moved to cold storage.', action: 'Undo', onAction: () => {} });
      }}
      >
        Notice
      </Button>
      <Button variant="destructive" onClick={() => {
        toast.push({ tone: 'error', text: 'Export failed', detail: 'The disk is full.' });
      }}
      >
        Error
      </Button>
    </div>
  );
};

export const Page = (): ReactNode => {
  const [tier, setTier] = useState<MaterialTier>('chrome');
  const [agent, setAgent] = useState<string | null>('cc');
  const [native, setNative] = useState<string | null>('cx');
  const [found, setFound] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [text, setText] = useState('~/Projects/ai-manager');
  const [on, setOn] = useState(true);
  const [ticked, setTicked] = useState<CheckedState>(true);
  const [some, setSome] = useState<CheckedState>('indeterminate');
  const [volume, setVolume] = useState(62);
  const [page, setPage] = useState(2);
  const [size, setSize] = useState(25);
  const [tab, setTab] = useState('turns');
  const [scope, setScope] = useState('all');
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState<SortState>({
    key: 'turns',
    direction: 'descending',
  });
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set(['cc']));
  const [widths, setWidths] = useState<Readonly<Record<string, string>>>({});

  const columns: readonly Column<Session>[] = [
    {
      key: 'agent',
      header: 'Agent',
      sortable: true,
      resizable: true,
      width: widths.agent,
      render: (row) => row.agent,
    },
    { key: 'turns', header: 'Turns', align: 'end', sortable: true, variant: 'figure', render: (row) => String(row.turns) },
    { key: 'cost', header: 'Cost', align: 'end', variant: 'figure', render: (row) => row.cost },
    { key: 'seen', header: 'Last seen', variant: 'literal', render: (row) => row.seen },
    {
      key: 'state',
      header: 'State',
      render: (row) => {
        return <Status tone={TONE[row.state]}>{row.state === 'ok' ? 'Indexed' : row.state === 'warn' ? 'Partial' : 'Failed'}</Status>;
      },
    },
  ];

  const ordered = [...ROWS].sort((a, b) => {
    const dir = sort.direction === 'ascending' ? 1 : -1;
    return sort.key === 'agent' ? a.agent.localeCompare(b.agent) * dir : (a.turns - b.turns) * dir;
  });

  const matches = AGENTS.filter((option) => {
    return option.label.toLowerCase().includes(query.toLowerCase());
  });

  return (
    <Material tier={tier}>
      <ToastProvider>
        <div className="wash"><i /><i /><i /><i /></div>
        <div className="sheet">
          <div className="spec">
            <h1>LintelJS UI</h1>
            <p>
              Every surface here comes from the package. The frame is the same shell the mocks
              use, so the two pages can be put side by side.
            </p>
          </div>

          <div className="row">
            <SegmentedControl
              label="Material tier"
              animated
              value={tier}
              options={[{ value: 'chrome', label: 'Chrome' }, { value: 'flat', label: 'Flat' }]}
              onChange={setTier}
            />
            <Menu items={MENU} onSelect={() => {}} trigger="Order and filter" size="sm" />
            <Toasts />
          </div>

          <div className="grid">
            <Section title="Button">
              <div className="row">
                <Button variant="primary">Primary</Button>
                <Button>Subtle</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Delete</Button>
              </div>
              <div className="row">
                <Button size="sm" busy><Spinner />Saving</Button>
                <Button size="sm" variant="ghost" intent="destructive">Discard</Button>
              </div>
            </Section>

            <Section title="Switch and Checkbox">
              <Switch checked={on} onChange={setOn} label="Index new sessions" showLabel />
              <CheckboxGroup label="Scopes">
                <Checkbox checked={some} onCheckedChange={setSome} label="Every project" />
                <CheckboxGroup label="Projects" nested>
                  <Checkbox checked={ticked} onCheckedChange={setTicked} label="ai-manager" detail="1,284 turns" />
                  <Checkbox checked={false} onCheckedChange={() => {}} label="linteljs" />
                </CheckboxGroup>
              </CheckboxGroup>
            </Section>

            <Section title="Fields">
              <Input value={text} onInput={setText} label="Workspace" literal mark={<SearchMark />} onClear={() => { setText(''); }} />
              <Input
                value=""
                onInput={() => {}}
                label="Name"
                placeholder="Untitled"
                hint="Shown in the sidebar."
                error="A name is required."
              />
            </Section>

            <Section title="Select">
              <Select options={AGENTS} value={agent} onValueChange={setAgent} label="Agent" />
              <NativeSelect options={AGENTS} value={native} onValueChange={setNative} label="Agent, natively" />
              <Autocomplete
                options={matches}
                value={found}
                onValueChange={setFound}
                onInputChange={setQuery}
                label="Find an agent"
                allowCustom
              />
            </Section>

            <Section title="Slider">
              <Slider value={volume} onChange={setVolume} label="Retention" formatValue={(v) => String(Math.round(v))} />
            </Section>

            <Section title="Usage">
              <BarRow rows={BARS} label="Turns by agent" formatValue={(v) => v.toLocaleString()} />
            </Section>

            <Section title="Disclosure">
              <Disclosure summary="What the indexer reads" meta="4 paths">
                Every transcript under the workspace root, plus the session index beside it.
              </Disclosure>
              <Disclosure summary="What it never reads" meta="2 paths">
                Anything inside node_modules, and any file the project marks private.
              </Disclosure>
            </Section>

            <Section title="Loader">
              <Loader label="Reading session history" />
            </Section>
          </div>

          <DisclosureCard summary="Tool execution" meta="git status" tone="neutral">
            On branch main. Your branch is up to date with origin/main.
          </DisclosureCard>

          <Card title="Five thousand options, windowed">
            <div className="row">
              <BigSelect />
              <BigAutocomplete />
            </div>
          </Card>

          <Card title="Every session, virtualized">
            <PagedSessions columns={columns} />
          </Card>

          <Card title="Sessions" action={<Button size="sm" variant="ghost" onClick={() => { setOpen(true); }}>Open dialog</Button>}>
            <Table
              columns={columns}
              rows={ordered}
              rowKey={(row) => row.id}
              sort={sort}
              onSort={(key) => {
                setSort((was) => {
                  return {
                    key,
                    direction: was.key === key && was.direction === 'descending' ? 'ascending' : 'descending',
                  };
                });
              }}
              getChildren={(row) => row.children}
              expanded={expanded}
              onExpandedChange={(key, isOpen) => {
                setExpanded((was) => {
                  const next = new Set(was);

                  if (isOpen) {
                    next.add(key);
                  }
                  else {
                    next.delete(key);
                  }

                  return next;
                });
              }}
              expandLabel={(row) => `Show sessions for ${row.agent}`}
              onColumnResize={(key, width) => {
                setWidths((was) => {
                  return { ...was, [key]: `${String(Math.round(width))}px` };
                });
              }}
              layout="fixed"
              maxHeight="20rem"
              footer={(
                <Pagination
                  page={page}
                  onPageChange={setPage}
                  count={384}
                  pageSize={size}
                  onPageSizeChange={setSize}
                  label="Sessions"
                />
              )}
            />
          </Card>

          <div className="row">
            <SegmentedControl
              label="Scope"
              animated
              value={scope}
              options={[{ value: 'all', label: 'All' }, { value: 'mine', label: 'Mine' }, { value: 'shared', label: 'Shared' }]}
              onChange={setScope}
            />
            <Status tone="success">Indexed</Status>
            <Status tone="warn">Partial</Status>
            <Status tone="error">Failed</Status>
          </div>

          <Card title="Tabs">
            <Tabs
              label="Session detail"
              value={tab}
              onChange={setTab}
              items={[
                { value: 'turns', label: 'Turns' },
                { value: 'files', label: 'Files' },
                { value: 'cost', label: 'Cost', disabled: true },
              ]}
            >
              <TabsPanel value="turns">1,284 turns across 12 sessions.</TabsPanel>
              <TabsPanel value="files">42 files read, 8 written.</TabsPanel>
              <TabsPanel value="cost">$412.90 this month.</TabsPanel>
            </Tabs>
          </Card>

          <Dialog
            open={open}
            onClose={() => { setOpen(false); }}
            title="Delete every session?"
            note="1,284 transcripts and their indexes. This cannot be undone."
            footer={(
              <>
                <Button variant="ghost" onClick={() => { setOpen(false); }}>Cancel</Button>
                <Button variant="destructive" onClick={() => { setOpen(false); }}>Delete</Button>
              </>
            )}
          >
            <p>Everything under the current workspace, including archived runs.</p>
          </Dialog>
        </div>
      </ToastProvider>
    </Material>
  );
};
