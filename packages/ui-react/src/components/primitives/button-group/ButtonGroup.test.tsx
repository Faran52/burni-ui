import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { ButtonGroup } from './ButtonGroup.tsx';

describe('ButtonGroup', () => {
  it('is one named group holding its buttons', () => {
    render(
      <ButtonGroup label="Row actions">
        <button type="button">Rerun</button>
        <button type="button">Archive</button>
      </ButtonGroup>,
    );

    const group = screen.getByRole('group', { name: 'Row actions' });

    expect(group.querySelectorAll('button')).toHaveLength(2);
  });
});
