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

    expect(screen.getByRole('group', { name: 'Endpoint' })).not.toBeNull();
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

    expect(screen.getByRole('group').getAttribute('style')).toContain('auto 1fr auto');
  });
});
