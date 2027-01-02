import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { type FC, useState } from 'react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Fieldset } from '../fieldset/Fieldset.tsx';

import { ColorPicker, type ColorPickerProps } from './ColorPicker.tsx';

type OwnerProps = Partial<ColorPickerProps>;

const SWATCHES = [
  {
    value: 'rgb(9 105 218)',
    label: 'Blue',
  },
  {
    value: '#1a7f3780',
    label: 'Green',
  },
  {
    value: 'no colour',
    label: 'Ink',
  },
];

const Owner: FC<OwnerProps> = ({ value: initial = '#0969da', ...props }) => {
  const [value, setValue] = useState(initial);

  return (
    <form aria-label="Theme">
      <ColorPicker
        label="Accent"
        name="accent"
        {...props}
        value={value}
        onValueChange={setValue}
      />
      <button type="button">Next</button>
    </form>
  );
};

const posted = (): FormDataEntryValue | null => {
  const form = screen.getByRole<HTMLFormElement>('form');
  const data = new FormData(form);

  return data.get('accent');
};

const trigger = (): HTMLElement => {
  return screen.getByRole('button', { name: /^Accent/ });
};

const open = async (): Promise<void> => {
  await userEvent.click(trigger());

  await vi.waitFor(() => {
    expect(document.activeElement).toBe(screen.getByRole('slider', { name: 'Saturation and brightness' }));
  });
};

const code = (): HTMLInputElement => {
  return screen.getByRole('textbox', { name: 'Colour code' });
};

const spoken = (name: string): string | null => {
  return screen.getByRole('slider', { name })
    .getAttribute('aria-valuetext');
};

const press = async (name: string, keys: string): Promise<void> => {
  screen.getByRole('slider', { name })
    .focus();

  await userEvent.keyboard(keys);
};

describe('ColorPicker', () => {
  it('says its colour in its name, posts it, and keeps the popup away until asked', async () => {
    render(<Owner hint="Used for links" />);

    const named = screen.getByRole('button', { name: 'Accent #0969da' });
    const describedBy = named.getAttribute('aria-describedby');
    const hint = screen.getByText('Used for links');
    const closed = screen.queryByRole('dialog');
    const value = posted();

    await open();

    const dialog = screen.queryByRole('dialog', { name: 'Accent' });

    expect(describedBy).toBe(hint.id);
    expect(closed).toBeNull();
    expect(value).toBe('#0969da');
    expect(dialog).not.toBeNull();
  });

  it('changes the colour from the keyboard, and says each part of it', async () => {
    render(<Owner value="hsl(0 100% 50%)" />);

    await open();

    const before = spoken('Saturation and brightness');

    await press('Saturation and brightness', '{ArrowDown}');

    const after = spoken('Saturation and brightness');

    await press('Hue', '{ArrowRight}');

    const hue = spoken('Hue');
    const value = posted();

    expect(before).toBe('100%, 100%');
    expect(after).toBe('100%, 99%');
    expect(hue).toBe('1°');
    expect(value).toBe('#fc0400');
  });

  it('keeps the hue of a grey, which its code cannot hold', async () => {
    const onValueChange = vi.fn();

    render(
      <ColorPicker
        label="Accent"
        value="#808080"
        onValueChange={onValueChange}
      />,
    );

    await open();
    await press('Hue', '{ArrowRight}');

    await expect.poll(() => {
      return spoken('Hue');
    }).toBe('1°');

    await press('Hue', '{ArrowRight}');

    await expect.poll(() => {
      return spoken('Hue');
    }).toBe('2°');

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it.each([
    {
      typed: 'FF0000{Enter}',
      value: '#ff0000',
    },
    {
      typed: 'rgb(26, 127, 55){Tab}',
      value: '#1a7f37',
    },
    {
      typed: 'Red{Enter}',
      value: '#ff0000',
    },
    {
      typed: '#ff000080{Enter}',
      value: '#ff0000',
    },
    {
      typed: 'nothing{Enter}',
      value: '#0969da',
    },
  ])('takes $typed as $value', async ({ typed, value }) => {
    render(<Owner />);

    await open();

    const field = code();

    await userEvent.clear(field);
    await userEvent.type(field, typed);

    const kept = posted();
    const { value: shown } = field;

    expect(kept).toBe(value);
    expect(shown).toBe(value);
  });

  it('shows and posts what the owner kept when it refuses a colour', async () => {
    const onValueChange = vi.fn();

    render(
      <form aria-label="Theme">
        <ColorPicker
          label="Accent"
          name="accent"
          value="#0969da"
          onValueChange={onValueChange}
        />
      </form>,
    );

    await open();
    await userEvent.clear(code());
    await userEvent.type(code(), 'red{Enter}');

    const { value: shown } = code();
    const { textContent } = trigger();
    const value = posted();

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('#ff0000');
    expect(shown).toBe('#0969da');
    expect(textContent).toBe('#0969da');
    expect(value).toBe('#0969da');
  });

  it('has an opacity only when asked for one', async () => {
    const { unmount } = render(<Owner value="#0969da80" />);

    await open();

    const none = screen.queryByRole('slider', { name: 'Opacity' });
    const opaque = posted();

    unmount();

    render(<Owner alpha value="#0969da80" />);

    await open();

    const half = spoken('Opacity');
    const seeThrough = posted();

    await press('Opacity', '{End}');

    const full = posted();

    await userEvent.clear(code());
    await userEvent.type(code(), '#ff000040{Enter}');

    const typed = posted();

    expect(none).toBeNull();
    expect(opaque).toBe('#0969da');
    expect(half).toBe('50%');
    expect(seeThrough).toBe('#0969da80');
    expect(full).toBe('#0969da');
    expect(typed).toBe('#ff000040');
  });

  it('follows its owner to another colour', async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <ColorPicker
        label="Accent"
        value="hsl(0 100% 50%)"
        onValueChange={onValueChange}
      />,
    );

    await open();

    const before = spoken('Hue');

    rerender(
      <ColorPicker
        label="Accent"
        value="hsl(120 100% 50%)"
        onValueChange={onValueChange}
      />,
    );

    await expect.poll(() => {
      return spoken('Hue');
    }).toBe('120°');

    expect(before).toBe('0°');
  });

  it('has no group of swatches when it is given none', async () => {
    render(<Owner />);

    await open();

    const group = screen.queryByRole('group', { name: 'Swatches' });

    expect(group).toBeNull();
  });

  it('marks the swatch that is its colour, and takes another', async () => {
    render(<Owner swatches={SWATCHES} />);

    await open();

    const group = screen.queryByRole('group', { name: 'Swatches' });
    const blue = screen.getByRole('button', { name: 'Blue' });
    const green = screen.getByRole('button', { name: 'Green' });
    const before = blue.getAttribute('aria-pressed');

    await userEvent.click(green);

    const after = blue.getAttribute('aria-pressed');
    const pressed = green.getAttribute('aria-pressed');
    const value = posted();

    expect(group).not.toBeNull();
    expect(before).toBe('true');
    expect(after).toBe('false');
    expect(pressed).toBe('true');
    expect(value).toBe('#1a7f37');
  });

  it('is black for a value that is no colour', () => {
    render(<Owner value="none" />);

    const value = posted();

    expect(value).toBe('#000000');
  });

  it('goes back to the page by Tab from either end of the popup, and closes', async () => {
    render(<Owner />);

    await open();
    await userEvent.tab({ shift: true });

    const { activeElement: back } = document;

    await vi.waitFor(() => {
      const dialog = screen.queryByRole('dialog');

      expect(dialog).toBeNull();
    });

    await open();
    await userEvent.tab();

    const { activeElement: inside } = document;
    const hue = screen.getByRole('slider', { name: 'Hue' });

    await userEvent.tab();
    await userEvent.tab();

    const { activeElement: on } = document;

    await vi.waitFor(() => {
      const dialog = screen.queryByRole('dialog');

      expect(dialog).toBeNull();
    });

    const next = screen.getByRole('button', { name: 'Next' });

    expect(back).toBe(trigger());
    expect(inside).toBe(hue);
    expect(on).toBe(next);
  });

  it('takes a press on its label to the control', async () => {
    render(<Owner />);

    const label = screen.getByText('Accent');

    await userEvent.click(label);

    const { activeElement } = document;

    expect(activeElement).toBe(trigger());
  });

  it('points at what is wrong', () => {
    render(<Owner error="Too pale to read" />);

    const errorMessage = trigger()
      .getAttribute('aria-errormessage');
    const error = screen.getByRole('alert');

    expect(errorMessage).toBe(error.id);
  });

  it.each([
    {
      state: 'disabled',
      held: { disabled: true },
      value: null,
    },
    {
      state: 'read-only',
      held: { readOnly: true },
      value: '#0969da',
    },
  ])('stays shut while $state', async ({ held, value }) => {
    render(<Owner {...held} />);

    await userEvent.click(trigger());

    const dialog = screen.queryByRole('dialog');
    const kept = posted();

    expect(dialog).toBeNull();
    expect(kept).toBe(value);
  });

  it('locks an open popup when its fieldset is disabled', async () => {
    const draw = (disabled: boolean) => {
      return (
        <Fieldset label="Theme" disabled={disabled}>
          <Owner swatches={SWATCHES} />
        </Fieldset>
      );
    };

    const { rerender } = render(draw(false));

    await open();

    rerender(draw(true));

    await press('Hue', '{End}');
    await userEvent.type(code(), 'red{Enter}');

    const { disabled } = screen.getByRole<HTMLButtonElement>('button', { name: 'Green' });
    const { textContent } = trigger();
    const value = posted();

    expect(disabled).toBe(true);
    expect(textContent).toBe('#0969da');
    expect(value).toBeNull();
  });

  it('has no spelling mistakes in its code', async () => {
    render(<Owner />);
    await open();

    const checked = code().getAttribute('spellcheck');

    expect(checked).toBe('false');
  });
});
