import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { type FC, useState } from 'react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { RatingGroup, type RatingGroupProps } from './RatingGroup.tsx';

type OwnerProps = Partial<RatingGroupProps>;

const Owner: FC<OwnerProps> = ({ value: initial = 0, ...props }) => {
  const [value, setValue] = useState(initial);

  return (
    <form aria-label="Review">
      <RatingGroup
        label="Quality"
        name="quality"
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

  return data.get('quality');
};

const chosen = (): (string | null)[] => {
  return screen.queryAllByRole('radio', { checked: true })
    .map((star) => {
      return star.getAttribute('aria-label');
    });
};

describe('RatingGroup', () => {
  it('names each star, and chooses none until somebody does', () => {
    render(<Owner hint="From the last visit" />);

    const names = screen.getAllByRole('radio')
      .map((star) => {
        return star.getAttribute('aria-label');
      });
    const describedBy = screen.getByRole('radiogroup', { name: 'Quality' })
      .getAttribute('aria-describedby');
    const hint = screen.getByText('From the last visit');
    const none = chosen();
    const value = posted();

    expect(names).toEqual([
      '1 star',
      '2 stars',
      '3 stars',
      '4 stars',
      '5 stars',
    ]);

    expect(describedBy).toBe(hint.id);
    expect(none).toEqual([]);
    expect(value).toBe('');
  });

  it('takes the star that is pressed, and posts it', async () => {
    render(<Owner />);

    const star = screen.getByRole('radio', { name: '4 stars' });

    await userEvent.click(star);

    const names = chosen();
    const value = posted();

    expect(names).toEqual(['4 stars']);
    expect(value).toBe('4');
  });

  it('moves by halves with the keyboard, and back to no rating', async () => {
    render(
      <Owner
        value={1}
        allowHalf
        count={3}
      />,
    );

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');

    const up = chosen();
    const half = posted();

    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}');

    const down = chosen();
    const none = posted();

    expect(up).toEqual(['1.5 stars']);
    expect(half).toBe('1.5');
    expect(down).toEqual([]);
    expect(none).toBe('');
  });

  it('draws and posts what the owner kept when it refuses a press', async () => {
    const onValueChange = vi.fn();

    render(
      <form aria-label="Review">
        <RatingGroup
          label="Quality"
          name="quality"
          value={2}
          onValueChange={onValueChange}
        />
      </form>,
    );

    const star = screen.getByRole('radio', { name: '5 stars' });

    await userEvent.click(star);

    const names = chosen();
    const value = posted();

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(5);
    expect(names).toEqual(['2 stars']);
    expect(value).toBe('2');
  });

  it('stops a form without a rating, and takes the reader to the first star', async () => {
    render(<Owner required error="Choose a rating" />);

    const form = screen.getByRole<HTMLFormElement>('form');
    const group = screen.getByRole('radiogroup');
    const required = group.getAttribute('aria-required');
    const errorMessage = group.getAttribute('aria-errormessage');
    const error = screen.getByRole('alert');
    const passes = form.checkValidity();

    form
      .querySelector('input')
      ?.focus();

    await userEvent.keyboard(' ');

    const names = chosen();
    const passesNow = form.checkValidity();

    expect(required).toBe('true');
    expect(errorMessage).toBe(error.id);
    expect(passes).toBe(false);
    expect(names).toEqual(['1 star']);
    expect(passesNow).toBe(true);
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
      value: '2',
    },
  ])('holds its rating while $state', async ({ held, value }) => {
    render(<Owner {...held} value={2} />);

    const star = screen.getByRole('radio', { name: '5 stars' });

    await userEvent.click(star);

    const names = chosen();
    const kept = posted();

    expect(names).toEqual(['2 stars']);
    expect(kept).toBe(value);
  });

  it('has no star to give the focus to when it has none', () => {
    const failed = vi.fn((event: ErrorEvent) => {
      event.preventDefault();
    });

    window.addEventListener('error', failed);

    render(<Owner count={0} />);
    document.querySelector<HTMLInputElement>('.burni-rating-group__input')?.focus();
    window.removeEventListener('error', failed);

    const stars = screen.queryAllByRole('radio');

    expect(stars).toEqual([]);
    expect(failed).not.toHaveBeenCalled();
  });
});
