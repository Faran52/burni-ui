import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { InputGroup } from './InputGroup.tsx';

describe('InputGroup', () => {
  it('names the whole composition, which the field label cannot', () => {
    render(
      <InputGroup label="Endpoint" before="https://">
        <input aria-label="Host" />
      </InputGroup>,
    );

    const endpointGroup = screen.getByRole('group', { name: 'Endpoint' });

    expect(endpointGroup).not.toBeNull();
  });

  it('gives the field the free column and the addons only what they need', () => {
    render(
      <InputGroup
        label="Endpoint"
        before="https://"
        after={<button type="button">Go</button>}
      >
        <input aria-label="Host" />
      </InputGroup>,
    );

    const groupStyle = screen.getByRole('group').getAttribute('style');

    expect(groupStyle).toContain('auto minmax(0, 1fr) auto');
  });
});
