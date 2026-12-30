import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { CheckboxGroup } from './CheckboxGroup.tsx';

describe('CheckboxGroup', () => {
  it('names the set, so a reader hears what the boxes have in common', () => {
    render(<CheckboxGroup label="Scopes">boxes</CheckboxGroup>);

    const scopesGroup = screen.getByRole('group', { name: 'Scopes' });

    expect(scopesGroup).not.toBeNull();
  });
});
