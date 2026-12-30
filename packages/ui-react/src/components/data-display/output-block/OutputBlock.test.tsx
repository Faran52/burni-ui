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

    const characterCount = screen.getByText(/20,050 chars/u);

    expect(characterCount).not.toBeNull();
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

    const ausgabe6ZeichenText = screen.getByText(/Ausgabe · 6 Zeichen/u);

    expect(ausgabe6ZeichenText).not.toBeNull();
  });

  it('never cuts an emoji in half', () => {
    const { container } = render(<OutputBlock label="output" text={`${'x'.repeat(19_999)}😀 done`} />);

    expect(container.querySelector('pre')?.textContent).toBe(`${'x'.repeat(19_999)}\n…`);
  });

  it('counts one character as one', () => {
    render(<OutputBlock label="output" text="x" />);

    const count = screen.getByText('output · 1 char');

    expect(count).not.toBeNull();
  });
});
