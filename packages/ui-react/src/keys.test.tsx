import { CodeBlock } from '@components/data-display/code-block/CodeBlock.tsx';
import { CodeLine } from '@components/data-display/code-line/CodeLine.tsx';
import { Diff } from '@components/data-display/diff/Diff.tsx';
import { DateInput } from '@components/inputs/date-input/DateInput.tsx';
import { Listbox } from '@components/inputs/listbox/Listbox.tsx';
import { NativeSelect } from '@components/inputs/native-select/NativeSelect.tsx';
import { Breadcrumb } from '@components/navigation/breadcrumb/Breadcrumb.tsx';
import { Pagination } from '@components/navigation/pagination/Pagination.tsx';
import { render } from '@testing-library/react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import type { ReactElement } from 'react';

interface Lined {
  readonly component: string;
  readonly drawn: ReactElement;
}

const CODE = 'const one = 1;\nconst two = 2;';

const hunks = [{
  file: 'one.ts',
  oldStart: 1,
  newStart: 1,
  lines: ['-a', '+b'],
}, {
  file: 'one.ts',
  oldStart: 9,
  newStart: 9,
  lines: ['-c', '+d'],
}];

const grouped = [
  {
    value: 'one',
    label: 'One',
    group: 'First',
  },
  {
    value: 'two',
    label: 'Two',
    group: 'Second',
  },
  {
    value: 'three',
    label: 'Three',
    group: 'First',
  },
];

const crumbs = [
  { label: 'Home' },
  { label: 'Team' },
  { label: 'Plan' },
];

const chosen = ['one'];
const ignore = vi.fn();

const LINED: readonly Lined[] = [
  { component: 'Breadcrumb', drawn: <Breadcrumb items={crumbs} label="Path" /> },
  { component: 'CodeBlock', drawn: <CodeBlock code={CODE} language="ts" /> },
  { component: 'CodeLine', drawn: <CodeLine text={CODE} language="ts" /> },
  {
    component: 'DateInput',
    drawn: (
      <DateInput
        value={null}
        onValueChange={ignore}
        label="Visit"
      />
    ),
  },
  { component: 'Diff', drawn: <Diff hunks={hunks} /> },
  {
    component: 'Listbox',
    drawn: (
      <Listbox
        options={grouped}
        value={chosen}
        onValueChange={ignore}
        label="Plan"
      />
    ),
  },
  {
    component: 'NativeSelect',
    drawn: (
      <NativeSelect
        options={grouped}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
  },
  {
    component: 'Pagination',
    drawn: (
      <Pagination
        page={3}
        count={400}
        onPageChange={ignore}
        label="Rows"
      />
    ),
  },
];

describe('The lists a component draws', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(LINED)('give React a key for each entry of $component', ({ drawn }) => {
    const told = vi.spyOn(console, 'error').mockReturnValue();

    render(drawn);

    expect(told).not.toHaveBeenCalled();
  });
});
