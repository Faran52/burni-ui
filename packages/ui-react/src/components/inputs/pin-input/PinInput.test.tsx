import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type FC, useState } from 'react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { PinInput } from './PinInput.tsx';

const Owner: FC = () => {
  const [value, setValue] = useState<readonly string[]>([
    '',
    '',
    '',
    '',
  ]);

  return (
    <PinInput
      value={value}
      onValueChange={setValue}
      count={4}
      label="Verification code"
    />
  );
};

describe('PinInput', () => {
  it('is a group named by its label, holding one cell per digit', () => {
    const value = [
      '',
      '',
      '',
      '',
    ];

    render(
      <PinInput
        value={value}
        onValueChange={vi.fn()}
        count={4}
        label="Verification code"
      />,
    );

    const verificationCodeGroup = screen.getByRole('group', { name: 'Verification code' });

    expect(verificationCodeGroup).not.toBeNull();

    const textboxs = screen.getAllByRole('textbox');

    expect(textboxs).toHaveLength(4);
  });

  it('names each cell by its place in the run', () => {
    const value = [
      '',
      '',
      '',
      '',
    ];

    render(
      <PinInput
        value={value}
        onValueChange={vi.fn()}
        count={4}
        label="Verification code"
      />,
    );

    const pinCode3Textbox = screen.getByRole('textbox', { name: 'pin code 3 of 4' });

    expect(pinCode3Textbox).not.toBeNull();
  });

  it('hands back the whole run, not the cell that changed', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const value = [
      '1',
      '',
      '',
      '',
    ];

    render(
      <PinInput
        value={value}
        onValueChange={onValueChange}
        count={4}
        label="Verification code"
      />,
    );

    await user.type(screen.getByRole('textbox', { name: 'pin code 2 of 4' }), '7');

    expect(onValueChange).toHaveBeenCalledWith([
      '1',
      '7',
      '',
      '',
    ]);
  });

  it('takes a code typed straight through when its owner holds the value in state', async () => {
    const user = userEvent.setup();

    render(<Owner />);
    await user.click(screen.getByRole('textbox', { name: 'pin code 1 of 4' }));
    await user.keyboard('4815');

    const cells = screen.getAllByRole<HTMLInputElement>('textbox')
      .map((cell) => {
        return cell.value;
      });

    expect(cells).toEqual([
      '4',
      '8',
      '1',
      '5',
    ]);
  });

  it('says when the last cell lands, which is the only moment worth acting on', () => {
    const onValueComplete = vi.fn();
    const value = [
      '1',
      '2',
      '3',
      '',
    ];
    const { rerender } = render(
      <PinInput
        value={value}
        onValueChange={vi.fn()}
        onValueComplete={onValueComplete}
        count={4}
        label="Verification code"
      />,
    );

    const pinInputValue = [
      '1',
      '2',
      '3',
      '4',
    ];

    rerender(
      <PinInput
        value={pinInputValue}
        onValueChange={vi.fn()}
        onValueComplete={onValueComplete}
        count={4}
        label="Verification code"
      />,
    );

    expect(onValueComplete).toHaveBeenCalledWith([
      '1',
      '2',
      '3',
      '4',
    ]);
  });

  it('masks the cells when asked, so a shoulder reads nothing', () => {
    const value = [
      '1',
      '2',
      '3',
      '4',
    ];

    render(
      <PinInput
        value={value}
        onValueChange={vi.fn()}
        count={4}
        label="Verification code"
        mask
      />,
    );

    const textboxs = screen.queryAllByRole('textbox');

    expect(textboxs).toHaveLength(0);
  });

  it('posts the run as one string under the name it was given', () => {
    const value = [
      '1',
      '2',
      '3',
      '4',
    ];
    const { container } = render(
      <PinInput
        value={value}
        onValueChange={vi.fn()}
        count={4}
        label="Verification code"
        name="code"
      />,
    );

    const hidden = container.querySelector('input[name="code"]');

    expect(hidden?.getAttribute('value')).toBe('1234');
  });

  it('is invalid and points at the error it renders', () => {
    const value = [
      '1',
      '2',
      '3',
      '4',
    ];

    render(
      <PinInput
        value={value}
        onValueChange={vi.fn()}
        count={4}
        label="Verification code"
        error="That code has expired."
      />,
    );

    const group = screen.getByRole('group', { name: 'Verification code' });
    const alert = screen.getByRole('alert');

    const groupInvalid = group.getAttribute('aria-invalid');

    expect(groupInvalid).toBe('true');

    const groupErrormessage = group.getAttribute('aria-errormessage');

    expect(groupErrormessage).toBe(alert.id);
  });

  it('says what it turned away when a paste is not digits', async () => {
    const user = userEvent.setup();
    const onValueInvalid = vi.fn();
    const empty = [
      '',
      '',
      '',
      '',
    ];

    render(
      <PinInput
        value={empty}
        onValueChange={vi.fn()}
        onValueInvalid={onValueInvalid}
        count={4}
        label="Verification code"
      />,
    );

    await user.tab();
    await user.paste('x');

    expect(onValueInvalid).toHaveBeenCalledWith('x');
  });
});
