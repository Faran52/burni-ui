import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { TagsInput } from './TagsInput.tsx';

describe('TagsInput', () => {
  it('draws the tags it was handed, and an entry field named by the label', () => {
    const value = ['react', 'zag'];

    render(
      <TagsInput
        value={value}
        onValueChange={vi.fn()}
        label="Topics"
      />,
    );

    const topicsField = screen.getByLabelText('Topics');

    expect(topicsField).not.toBeNull();

    const zagText = screen.getByText('zag');

    expect(zagText).not.toBeNull();
  });

  it('says its tags are disabled along with it', () => {
    const value = ['react'];

    render(
      <TagsInput
        value={value}
        onValueChange={vi.fn()}
        label="Topics"
        disabled
      />,
    );

    expect(screen.getByText('react')
      .closest('[data-part="item"]')
      ?.getAttribute('aria-disabled')).toBe('true');
  });

  it('adds a tag on the delimiter, and hands back the whole list', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const value = ['react'];

    render(
      <TagsInput
        value={value}
        onValueChange={onValueChange}
        label="Topics"
      />,
    );

    await user.type(screen.getByLabelText('Topics'), 'zag{Enter}');

    expect(onValueChange).toHaveBeenCalledWith(['react', 'zag']);
  });

  it('says so when its validator refuses a tag', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onValueInvalid = vi.fn();

    const value = ['react'];

    render(
      <TagsInput
        value={value}
        onValueChange={onValueChange}
        onValueInvalid={onValueInvalid}
        label="Topics"
        validate={() => {
          return false;
        }}
      />,
    );

    await user.type(screen.getByLabelText('Topics'), 'zag{Enter}');

    expect(onValueInvalid).toHaveBeenCalledOnce();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('removes the tag whose trigger was pressed', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const value = ['react', 'zag'];

    render(
      <TagsInput
        value={value}
        onValueChange={onValueChange}
        label="Topics"
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Delete tag react' }));

    expect(onValueChange).toHaveBeenCalledWith(['zag']);
  });

  it('clears every tag from the one trigger that says so', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const value = ['react', 'zag'];

    render(
      <TagsInput
        value={value}
        onValueChange={onValueChange}
        label="Topics"
        clearLabel="Clear the topics"
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Clear the topics' }));

    expect(onValueChange).toHaveBeenCalledWith([]);
  });

  it('refuses a duplicate unless a caller asks for one', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const value = ['react'];

    render(
      <TagsInput
        value={value}
        onValueChange={onValueChange}
        label="Topics"
      />,
    );

    await user.type(screen.getByLabelText('Topics'), 'react{Enter}');

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('posts the tags as one string under the name it was given', () => {
    const value = ['react', 'zag'];
    const { container } = render(
      <TagsInput
        value={value}
        onValueChange={vi.fn()}
        label="Topics"
        name="topics"
      />,
    );

    const hidden = container.querySelector('input[name="topics"]');

    expect(hidden?.getAttribute('value')).toBe('react, zag');
  });

  it('is invalid and points at the error it renders', () => {
    render(
      <TagsInput
        value={[]}
        onValueChange={vi.fn()}
        label="Topics"
        error="At least one topic."
      />,
    );

    const control = screen.getByLabelText('Topics');
    const alert = screen.getByRole('alert');

    const controlInvalid = control.getAttribute('aria-invalid');

    expect(controlInvalid).toBe('true');

    const controlErrormessage = control.getAttribute('aria-errormessage');

    expect(controlErrormessage).toBe(alert.id);
  });

  it('adds a tag as its sanitizer rewrites it', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <TagsInput
        value={[]}
        onValueChange={onValueChange}
        label="Topics"
        sanitizeValue={(value) => {
          return value.toLowerCase();
        }}
      />,
    );

    await user.type(screen.getByLabelText('Topics'), 'React{Enter}');

    expect(onValueChange).toHaveBeenCalledWith(['react']);
  });

  it('hides its label from sight but keeps it as the name', () => {
    const { rerender } = render(
      <TagsInput
        value={[]}
        onValueChange={vi.fn()}
        label="Topics"
      />,
    );
    const shown = screen.getByText('Topics').className;

    rerender(
      <TagsInput
        value={[]}
        onValueChange={vi.fn()}
        label="Topics"
        hideLabel
      />,
    );

    expect(screen.getByText('Topics').className).not.toBe(shown);

    const topicsField = screen.getByLabelText('Topics');

    expect(topicsField).not.toBeNull();
  });

  it('starts with the text it was handed, and asks before a press outside counts', async () => {
    const user = userEvent.setup();
    const onInteractOutside = vi.fn();
    const value = ['alpha'];

    render(
      <>
        <TagsInput
          value={value}
          onValueChange={vi.fn()}
          label="Tags"
          defaultInputValue="be"
          onInteractOutside={onInteractOutside}
        />
        <button type="button">Outside</button>
      </>,
    );

    const field = screen.getByRole('textbox', { name: 'Tags' });
    const text = field instanceof HTMLInputElement ? field.value : undefined;

    expect(text).toBe('be');

    await user.click(field);
    await user.click(screen.getByRole('button', { name: 'Outside' }));

    expect(onInteractOutside).toHaveBeenCalledOnce();
  });
});
