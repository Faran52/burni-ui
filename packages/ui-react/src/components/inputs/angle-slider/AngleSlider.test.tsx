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

import { AngleSlider, type AngleSliderProps } from './AngleSlider.tsx';

type OwnerProps = Partial<AngleSliderProps>;

const Owner: FC<OwnerProps> = ({ value: initial = 90, ...props }) => {
  const [value, setValue] = useState(initial);

  return (
    <form id="shadow" aria-label="Shadow">
      <AngleSlider
        label="Angle"
        name="angle"
        {...props}
        value={value}
        onValueChange={setValue}
      />
    </form>
  );
};

const posted = (): FormDataEntryValue | null => {
  const form = screen.getByRole<HTMLFormElement>('form');
  const data = new FormData(form);

  return data.get('angle');
};

const said = (name: string): string | null => {
  return screen.getByRole('slider', { name: 'Angle' })
    .getAttribute(name);
};

describe('AngleSlider', () => {
  it('moves with the arrows, and posts what it draws', async () => {
    render(<Owner hint="From the top, clockwise" />);

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await screen.findByRole('slider', { value: { now: 91 } });
    await userEvent.keyboard('{ArrowRight}');
    await screen.findByRole('slider', { value: { now: 92 } });
    await userEvent.keyboard('{ArrowLeft}');
    await screen.findByRole('slider', { value: { now: 91 } });

    const hint = screen.getByText('From the top, clockwise');
    const now = said('aria-valuenow');
    const text = said('aria-valuetext');
    const describedBy = said('aria-describedby');
    const value = posted();

    expect(now).toBe('91');
    expect(text).toBe('91°');
    expect(describedBy).toBe(hint.id);
    expect(value).toBe('91');
  });

  it('commits the angle each key press reached', async () => {
    const onValueCommit = vi.fn();

    render(<Owner step={15} onValueCommit={onValueCommit} />);

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{End}{End}{Home}');

    const commits = onValueCommit.mock.calls.flat();

    expect(commits).toEqual([
      105,
      345,
      345,
      0,
    ]);
  });

  it('draws and posts what the owner kept when it refuses a move', async () => {
    const onValueChange = vi.fn();

    render(
      <form aria-label="Shadow">
        <AngleSlider
          label="Angle"
          name="angle"
          value={45}
          onValueChange={onValueChange}
        />
      </form>,
    );

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');

    const now = said('aria-valuenow');
    const value = posted();

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(46);
    expect(now).toBe('45');
    expect(value).toBe('45');
  });

  it('prints the figure only when it is told how', () => {
    const { rerender } = render(<Owner />);

    const before = screen.queryByRole('status');

    rerender(
      <Owner
        formatValue={(value) => {
          return `${String(value)} degrees`;
        }}
      />,
    );

    const after = screen.getByRole('status');
    const text = said('aria-valuetext');

    expect(before).toBeNull();
    expect(after.textContent).toBe('90 degrees');
    expect(text).toBe('90 degrees');
  });

  it('says what is wrong', () => {
    render(<Owner error="Point it down" />);

    const error = screen.getByRole('alert');
    const invalid = said('aria-invalid');
    const errorMessage = said('aria-errormessage');

    expect(invalid).toBe('true');
    expect(errorMessage).toBe(error.id);
  });

  it('posts to a form it is not inside', () => {
    render(
      <>
        <form id="elsewhere" aria-label="Shadow" />
        <AngleSlider
          label="Angle"
          name="angle"
          form="elsewhere"
          value={30}
          onValueChange={vi.fn()}
        />
      </>,
    );

    const value = posted();

    expect(value).toBe('30');
  });

  it('holds its angle while read-only, and still posts it', async () => {
    render(<Owner readOnly />);

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');

    const readOnly = said('aria-readonly');
    const focused = screen.getByRole('slider') === document.activeElement;
    const value = posted();

    expect(readOnly).toBe('true');
    expect(focused).toBe(true);
    expect(value).toBe('90');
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
  ])('takes no focus and posts nothing when disabled by $by', ({ own, group }) => {
    render(
      <form aria-label="Shadow">
        <Fieldset label="Light" disabled={group}>
          <AngleSlider
            label="Angle"
            name="angle"
            disabled={own}
            value={90}
            onValueChange={vi.fn()}
          />
        </Fieldset>
      </form>,
    );

    const disabled = said('aria-disabled');
    const stop = said('tabindex');
    const value = posted();

    expect(disabled).toBe('true');
    expect(stop).toBeNull();
    expect(value).toBeNull();
  });
});
