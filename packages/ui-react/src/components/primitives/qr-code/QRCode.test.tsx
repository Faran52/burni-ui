import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { QRCode } from './QRCode.tsx';

const LINK = 'https://burni.dev';

const drawn = (): string | null => {
  const [path] = screen.getByRole('img')
    .getElementsByTagName('path');

  return path?.getAttribute('d') ?? null;
};

describe('QRCode', () => {
  it('goes by its label, at the size it is given', () => {
    render(
      <QRCode
        value={LINK}
        label="The Burni site"
        size={200}
      />,
    );

    const code = screen.getByRole('img', { name: 'The Burni site' });
    const width = code.getAttribute('width');
    const height = code.getAttribute('height');

    expect(width).toBe('200');
    expect(height).toBe('200');
  });

  it('draws another code for another value', () => {
    const { rerender } = render(<QRCode value={LINK} label="Link" />);

    const before = drawn();

    rerender(<QRCode value={`${LINK}/docs`} label="Link" />);

    const after = drawn();

    expect(before).toContain('M');
    expect(after).not.toBe(before);
  });

  // The first dark module is the corner of a finder, ten units a module.
  it('leaves four modules quiet round the code', () => {
    render(<QRCode value={LINK} label="Link" />);

    const start = drawn();

    expect(start?.startsWith('M40,40h')).toBe(true);
  });
});
