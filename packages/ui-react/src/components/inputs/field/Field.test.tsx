import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Field, type FieldProps } from './Field.tsx';

interface Said {
  readonly invalid: string | null;
  readonly hint: string | undefined;
  readonly error: string | undefined;
}

const draw = (props: Partial<FieldProps> = {}): HTMLInputElement => {
  render(
    <Field label="Starts on" {...props}>
      {(control) => {
        return <input type="date" {...control} />;
      }}
    </Field>,
  );

  return screen.getByLabelText<HTMLInputElement>('Starts on', { exact: false });
};

const textOf = (id: string | null): string | undefined => {
  return document.querySelector(`[id="${id ?? ''}"]`)?.textContent;
};

const said = (control: HTMLInputElement): Said => {
  const invalid = control.getAttribute('aria-invalid');
  const describedBy = control.getAttribute('aria-describedby');
  const errorMessage = control.getAttribute('aria-errormessage');
  const hint = textOf(describedBy);
  const error = textOf(errorMessage);

  const all: Said = {
    invalid,
    hint,
    error,
  };

  return all;
};

describe('Field', () => {
  it('names the control the caller draws, and leaves it calm', () => {
    const control = draw();
    const heard = said(control);

    expect(control.type).toBe('date');
    expect(control.required).toBe(false);

    expect(heard).toEqual({
      invalid: null,
      hint: undefined,
      error: undefined,
    });
  });

  it('describes the control with its hint, and says what is wrong with its error', () => {
    const control = draw({
      hint: 'In your own time zone',
      error: 'Pick a day after today',
    });
    const heard = said(control);

    expect(heard).toEqual({
      invalid: 'true',
      hint: 'In your own time zone',
      error: 'Pick a day after today',
    });
  });

  it('is invalid without a message when the caller says so', () => {
    const control = draw({ invalid: true });
    const heard = said(control);

    expect(heard).toEqual({
      invalid: 'true',
      hint: undefined,
      error: undefined,
    });
  });

  it('marks a required control for the eye, and leaves the mark out of its name', () => {
    const control = draw({ required: true });
    const hidden = screen.getByText('*')
      .getAttribute('aria-hidden');

    expect(control.required).toBe(true);
    expect(hidden).toBe('true');
  });

  it('points at no hint when it has none', () => {
    const control = draw();
    const described = control.getAttribute('aria-describedby');

    expect(described).toBeNull();
  });
});
