import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { type FC, useState } from 'react';
import { renderToString } from 'react-dom/server';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Fieldset } from '../fieldset/Fieldset.tsx';

import { SignaturePad, type SignaturePadProps } from './SignaturePad.tsx';

const EMPTY: readonly string[] = [];
const LINE = 'M 10 10 L 90 40 Z';
const DOT = 'M 5 5 L 6 6 Z';
const SIGNED = [LINE];
const TWO = [LINE, DOT];
const PICTURE = 'data:image/svg+xml,';

const Owner: FC<Partial<SignaturePadProps>> = ({ value: initial = EMPTY, ...props }) => {
  const [value, setValue] = useState(initial);

  return (
    <form aria-label="Contract">
      <SignaturePad
        label="Signature"
        name="signature"
        {...props}
        value={value}
        onValueChange={setValue}
      />
    </form>
  );
};

const posted = (): string | null => {
  const form = screen.getByRole<HTMLFormElement>('form');
  const data = new FormData(form);
  const value = data.get('signature');

  return typeof value === 'string' ? value : null;
};

const pad = (): HTMLElement => {
  return screen.getByRole('application', { name: 'Signature' });
};

const draw = async (): Promise<void> => {
  const target = pad();

  await userEvent.pointer([
    {
      keys: '[MouseLeft>]',
      target,
      coords: {
        clientX: 20,
        clientY: 20,
      },
    },
    {
      coords: {
        clientX: 80,
        clientY: 60,
      },
    },
    { keys: '[/MouseLeft]' },
  ]);
};

describe('SignaturePad', () => {
  it('posts what is drawn on it as a picture', async () => {
    render(<Owner />);

    const before = posted();

    await draw();

    const after = posted() ?? '';
    const svg = decodeURIComponent(after.slice(PICTURE.length));

    expect(before).toBe('');
    expect(after).toContain(PICTURE);
    expect(svg).toMatch(/^<svg [^>]*viewBox="0 0 360 144"><path d="M[^"]+"\/><\/svg>$/);
  });

  it('adds each stroke to the ones before it', async () => {
    const onValueChange = vi.fn<SignaturePadProps['onValueChange']>();

    render(
      <SignaturePad
        label="Signature"
        value={SIGNED}
        onValueChange={onValueChange}
      />,
    );

    await draw();

    const strokes = onValueChange.mock.lastCall?.[0];

    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(strokes).toHaveLength(2);
    expect(strokes?.[0]).toBe(LINE);
  });

  it('clears, and leaves the focus on the pad', async () => {
    render(<Owner value={TWO} clearLabel="Start again" />);

    const button = screen.getByRole('button', { name: 'Start again' });

    await userEvent.click(button);

    const left = screen.queryByRole('button');
    const value = posted();
    const control = pad();

    expect(left).toBeNull();
    expect(value).toBe('');
    expect(document.activeElement).toBe(control);
  });

  it('keeps the signature when the owner refuses to clear it', async () => {
    const onValueChange = vi.fn();

    render(
      <form aria-label="Contract">
        <SignaturePad
          label="Signature"
          name="signature"
          value={SIGNED}
          onValueChange={onValueChange}
        />
      </form>,
    );

    const before = posted();
    const button = screen.getByRole('button', { name: 'Clear' });

    await userEvent.click(button);

    const after = posted();

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith([]);
    expect(after).toBe(before);
    expect(after).toContain(PICTURE);
  });

  it('ties its hint and its error to the pad', async () => {
    const { rerender } = render(<Owner hint="Sign inside the box" />);

    const hint = screen.getByText('Sign inside the box');
    const describedBy = pad().getAttribute('aria-describedby');

    rerender(<Owner error="Sign to go on" />);

    const error = await screen.findByRole('alert');
    const invalid = pad().getAttribute('aria-invalid');
    const errorMessage = pad().getAttribute('aria-errormessage');

    expect(describedBy).toBe(hint.id);
    expect(invalid).toBe('true');
    expect(errorMessage).toBe(error.id);
  });

  it('is a picture while read-only, and still posts it', () => {
    render(<Owner readOnly value={SIGNED} />);

    const picture = screen.getByRole('img', { name: 'Signature' });
    const stop = picture.getAttribute('tabindex');
    const button = screen.queryByRole('button');
    const value = posted();

    expect(stop).toBeNull();
    expect(button).toBeNull();
    expect(value).toContain(PICTURE);
  });

  it.each([
    {
      by: 'itself',
      own: true,
      group: false,
    },
    {
      by: 'its fieldset',
      own: false,
      group: true,
    },
  ])('takes no stroke and posts nothing when disabled by $by', async ({ own, group }) => {
    const onValueChange = vi.fn();

    render(
      <form aria-label="Contract">
        <Fieldset label="Tenant" disabled={group}>
          <SignaturePad
            label="Signature"
            name="signature"
            disabled={own}
            value={SIGNED}
            onValueChange={onValueChange}
          />
        </Fieldset>
      </form>,
    );

    await userEvent.pointer({
      keys: '[MouseLeft]',
      target: pad(),
    });

    const stop = pad().getAttribute('tabindex');
    const button = screen.queryByRole('button');
    const value = posted();

    expect(onValueChange).not.toHaveBeenCalled();
    expect(stop).toBeNull();
    expect(button).toBeNull();
    expect(value).toBeNull();
  });

  it('does not scroll the page to the pad when it clears', async () => {
    render(<Owner value={TWO} clearLabel="Start again" />);

    const focus = vi.spyOn(pad(), 'focus');
    const button = screen.getByRole('button', { name: 'Start again' });

    await userEvent.click(button);

    const scrolling = focus.mock.calls
      .filter(([options]) => {
        return options?.preventScroll !== true;
      });

    expect(focus).toHaveBeenCalled();
    expect(scrolling).toEqual([]);
  });

  it('offers no clearing from the server, where a press could not do it', () => {
    const markup = renderToString(<Owner value={TWO} clearLabel="Start again" />);

    expect(markup).toContain('burni-signature-pad');
    expect(markup).not.toContain('Start again');
  });

  it('draws a stroke while the pen is down, three wide', async () => {
    const { container } = render(<Owner />);

    const strokes = (): (string | null)[] => {
      const paths = [...container.querySelectorAll('svg path[data-part="segment-path"]')];

      return paths
        .map((stroke) => {
          return stroke.getAttribute('d');
        });
    };

    const before = strokes();

    await userEvent.pointer([
      {
        keys: '[MouseLeft>]',
        target: pad(),
        coords: {
          clientX: 20,
          clientY: 20,
        },
      },
      {
        coords: {
          clientX: 80,
          clientY: 20,
        },
      },
    ]);

    const during = strokes();

    expect(before).toEqual([]);
    expect(during).toHaveLength(1);
    expect(during[0]).toMatch(/^M20\.00,18\.50 .* 65\.44,21\.50 /);
  });

  it('draws every stroke it was handed', () => {
    const { container } = render(<Owner value={TWO} />);
    const strokes = [...container.querySelectorAll('svg path[data-part="segment-path"]')]
      .map((stroke) => {
        return stroke.getAttribute('d');
      });

    expect(strokes).toEqual(TWO);
  });
});
