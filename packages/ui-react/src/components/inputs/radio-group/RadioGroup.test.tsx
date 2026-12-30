import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { RadioGroup } from './RadioGroup.tsx';

const OPTIONS = [
  {
    value: 'off',
    label: 'Never',
  },
  {
    value: 'daily',
    label: 'Once a day',
  },
  {
    value: 'live',
    label: 'As it happens',
    disabled: true,
  },
];

describe('RadioGroup', () => {
  it('is a radiogroup named by its label, holding one checked radio', () => {
    render(
      <RadioGroup
        options={OPTIONS}
        value="daily"
        onValueChange={vi.fn()}
        label="Digest"
      />,
    );

    const digestRadiogroup = screen.getByRole('radiogroup', { name: 'Digest' });

    expect(digestRadiogroup).not.toBeNull();

    const onceADayRadio = screen.getByRole('radio', {
      name: 'Once a day',
      checked: true,
    });

    expect(onceADayRadio).not.toBeNull();
  });

  it('reports the value it is moving to', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <RadioGroup
        options={OPTIONS}
        value="off"
        onValueChange={onValueChange}
        label="Digest"
      />,
    );

    await user.click(screen.getByRole('radio', { name: 'Once a day' }));

    expect(onValueChange).toHaveBeenCalledWith('daily');
  });

  it('will not move to an option its caller disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <RadioGroup
        options={OPTIONS}
        value="off"
        onValueChange={onValueChange}
        label="Digest"
      />,
    );

    await user.click(screen.getByRole('radio', { name: 'As it happens' }));

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('posts under the name it was given', () => {
    render(
      <RadioGroup
        options={OPTIONS}
        value="daily"
        onValueChange={vi.fn()}
        label="Digest"
        name="digest"
      />,
    );

    const onceADayRadioName = screen.getByRole('radio', { name: 'Once a day' }).getAttribute('name');

    expect(onceADayRadioName).toBe('digest');
  });

  it('is invalid down to each radio, and points at the error it renders', () => {
    render(
      <RadioGroup
        options={OPTIONS}
        value={null}
        onValueChange={vi.fn()}
        label="Digest"
        error="Pick one."
      />,
    );

    const group = screen.getByRole('radiogroup', { name: 'Digest' });
    const alert = screen.getByRole('alert');

    const groupInvalid = group.getAttribute('aria-invalid');

    expect(groupInvalid).toBe('true');

    const groupErrormessage = group.getAttribute('aria-errormessage');

    expect(groupErrormessage).toBe(alert.id);

    const neverRadioInvalid = screen.getByRole('radio', { name: 'Never' }).getAttribute('aria-invalid');

    expect(neverRadioInvalid).toBe('true');
  });

  it('posts what it draws while read-only, and whatever is pressed', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <form>
        <RadioGroup
          options={OPTIONS}
          value="off"
          onValueChange={onValueChange}
          label="Digest"
          name="digest"
          readOnly
        />
      </form>,
    );

    const daily = screen.getByText('Once a day');

    await user.click(daily);

    const [form] = container.getElementsByTagName('form');
    const posted = new FormData(form).get('digest');

    expect(posted).toBe('off');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('posts what its owner kept when the owner turns a press down', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form>
        <RadioGroup
          options={OPTIONS}
          value="off"
          onValueChange={vi.fn()}
          label="Digest"
          name="digest"
        />
      </form>,
    );

    const daily = screen.getByText('Once a day');

    await user.click(daily);

    const [form] = container.getElementsByTagName('form');
    const posted = new FormData(form).get('digest');

    expect(posted).toBe('off');
  });

  it('posts nothing while it is disabled', () => {
    const { container } = render(
      <form>
        <RadioGroup
          options={OPTIONS}
          value="off"
          onValueChange={vi.fn()}
          label="Digest"
          name="digest"
          disabled
        />
      </form>,
    );

    const [form] = container.getElementsByTagName('form');
    const posted = new FormData(form).get('digest');

    expect(posted).toBeNull();
  });

  it('says it is required, and belongs to the form it names', () => {
    render(
      <RadioGroup
        options={OPTIONS}
        value={null}
        onValueChange={vi.fn()}
        label="Digest"
        form="settings"
        id="digest-group"
        required
      />,
    );

    const group = screen.getByRole('radiogroup');
    const forms = screen.getAllByRole('radio')
      .map((radio) => {
        return radio.getAttribute('form');
      });

    expect(group.id).toBe('digest-group');
    const needed = group.getAttribute('aria-required');

    expect(needed).toBe('true');

    expect(forms).toEqual([
      'settings',
      'settings',
      'settings',
    ]);
  });
});
