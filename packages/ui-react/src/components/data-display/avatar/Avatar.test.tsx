import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Avatar } from './Avatar.tsx';

describe('Avatar', () => {
  it('falls back to initials, and keeps the whole name for a reader', () => {
    render(<Avatar name="Faran Ali" />);

    expect(screen.getByRole('img', { name: 'Faran Ali' }).textContent).toBe('FA');
  });

  it('keeps an emoji whole', () => {
    render(<Avatar name="🦊 Fox" />);

    expect(screen.getByRole('img', { name: '🦊 Fox' }).textContent).toBe('🦊F');
  });

  it('takes a fallback over the initials it would have derived', () => {
    render(<Avatar name="Claude Code" fallback="CC" />);

    expect(screen.getByRole('img', { name: 'Claude Code' }).textContent).toBe('CC');
  });

  it('hides the image until it has loaded, so the fallback is what a reader gets', () => {
    render(<Avatar name="Faran Ali" src="/avatar.png" />);

    const imgs = screen.getAllByRole('img');

    expect(imgs).toHaveLength(1);
  });

  it.each([
    [
      'one word, one letter',
      'Prince',
      'P',
    ],
    [
      'the first and last of many',
      'Ada King Lovelace',
      'AL',
    ],
    [
      'the words, not the space around them',
      '  Ada   Lovelace ',
      'AL',
    ],
    [
      'nothing at all from a blank name',
      '   ',
      '',
    ],
  ])('reads its initials off %s', (_, name, expected) => {
    render(<Avatar name={name} />);

    const drawn = document.querySelector('[data-part="fallback"]')?.textContent;

    expect(drawn).toBe(expected);
  });

  it('reports an image that could not be had', async () => {
    const onStatusChange = vi.fn();

    render(
      <Avatar
        name="Faran Ali"
        src="/avatar.png"
        onStatusChange={onStatusChange}
      />,
    );

    const image = screen.getByAltText('Faran Ali');

    fireEvent.error(image);

    await waitFor(() => {
      expect(onStatusChange.mock.calls).toEqual([['error']]);
    });
  });
});
