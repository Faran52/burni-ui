import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { OutputBlock } from './OutputBlock.tsx';

describe('OutputBlock', () => {
  it('clips a body past the cap but keeps the true length on the label', () => {
    const { container } = render(<OutputBlock label="output" text={'x'.repeat(20_050)} />);

    expect(screen.getByText(/20,050 chars/u)).not.toBeNull();
    expect(container.querySelector('pre')?.textContent).toHaveLength(20_002);
  });

  it('takes the caller wording, because the kit only knows how to say this in English', () => {
    render(
      <OutputBlock
        label="Ausgabe"
        text="bereit"
        formatLength={(chars) => {
          return `${String(chars)} Zeichen`;
        }}
      />,
    );

    expect(screen.getByText(/Ausgabe · 6 Zeichen/u)).not.toBeNull();
  });
});
