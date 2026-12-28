import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Button } from '../button/Button.tsx';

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

    const buttonElements = group.querySelectorAll('button');

    expect(buttonElements).toHaveLength(2);
  });

  it('marks the run as joined only when nothing separates the buttons', () => {
    const { rerender } = render(
      <ButtonGroup label="View">
        <Button>Grid</Button>
        <Button>List</Button>
      </ButtonGroup>,
    );

    const groupJoined = screen.getByRole('group').getAttribute('data-joined');

    expect(groupJoined).toBeNull();

    rerender(
      <ButtonGroup label="View" gap="none">
        <Button>Grid</Button>
        <Button>List</Button>
      </ButtonGroup>,
    );

    const nextGroupJoined = screen.getByRole('group').getAttribute('data-joined');

    expect(nextGroupJoined).toBe('horizontal');
  });

  it('tells the run which way it runs, because the corners differ', () => {
    render(
      <ButtonGroup
        label="View"
        gap="none"
        orientation="vertical"
      >
        <Button>Grid</Button>
        <Button>List</Button>
      </ButtonGroup>,
    );

    const groupJoined = screen.getByRole('group').getAttribute('data-joined');

    expect(groupJoined).toBe('vertical');
  });
});
