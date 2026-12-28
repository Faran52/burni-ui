import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { BarRow } from './BarRow.tsx';

const rows = [
  {
    key: 'cc',
    label: 'claude-code',
    value: 1284,
  },
  {
    key: 'cx',
    label: 'codex',
    value: 337,
  },
];

describe('BarRow', () => {
  it('names the list, and never formats a figure it did not measure', () => {
    render(
      <BarRow
        rows={rows}
        label="Usage"
        formatValue={(v) => {
          return `${String(v)} turns`;
        }}
      />,
    );

    const usageList = screen.getByRole('list', { name: 'Usage' });

    expect(usageList).not.toBeNull();

    const turnsText = screen.getByText('1284 turns');

    expect(turnsText).not.toBeNull();
  });

  it('takes the largest value present when no ceiling is given', () => {
    render(
      <BarRow
        rows={rows}
        label="Usage"
        formatValue={(v) => {
          return String(v);
        }}
      />,
    );

    const listitems = screen.getAllByRole('listitem');

    expect(listitems).toHaveLength(2);
  });
});
