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

  it('reads its tags out while read-only, with nothing to press', () => {
    const value = ['react', 'zag'];
    const { container } = render(
      <TagsInput
        value={value}
        onValueChange={vi.fn()}
        label="Topics"
        name="topics"
        hint="Set by your team."
        readOnly
      />,
    );

    const group = screen.getByRole('group', { name: 'Topics' });
    const hint = screen.getByText('Set by your team.');
    const buttons = screen.queryAllByRole('button');
    const posted = container.querySelector('input[name="topics"]');

    const describedBy = group.getAttribute('aria-describedby');

    expect(describedBy).toBe(hint.id);
    expect(buttons).toHaveLength(0);
    expect(posted?.hasAttribute('disabled')).toBe(false);
  });

  it('has nothing to press while it is disabled, and posts nothing', () => {
    const value = ['react'];
    const { container } = render(
      <TagsInput
        value={value}
        onValueChange={vi.fn()}
        label="Topics"
        name="topics"
        disabled
      />,
    );

    const buttons = screen.queryAllByRole('button');
    const group = screen.queryByRole('group');
    const posted = container.querySelector('input[name="topics"]');

    expect(buttons).toHaveLength(0);
    expect(group).toBeNull();
    expect(posted?.hasAttribute('disabled')).toBe(true);
  });

  it('offers to clear only what is there, and says when a tag is required', () => {
    render(
      <TagsInput
        value={[]}
        onValueChange={vi.fn()}
        label="Topics"
        placeholder="Add a topic"
        required
      />,
    );

    const clear = screen.getByRole<HTMLButtonElement>('button', { name: 'Clear all' });
    const control = screen.getByPlaceholderText('Add a topic');
    const boxes = screen.getAllByRole('textbox');

    expect(clear.disabled).toBe(true);
    expect(boxes).toEqual([control]);

    const needed = control.getAttribute('aria-required');

    expect(needed).toBe('true');
  });

  it('names each remove button as its caller words it', () => {
    const value = ['react'];

    render(
      <TagsInput
        value={value}
        onValueChange={vi.fn()}
        label="Topics"
        removeLabel={(tag) => {
          return `Drop ${tag}`;
        }}
      />,
    );

    const remove = screen.getByRole('button', { name: 'Drop react' });
    const clear = screen.getByRole('button', { name: 'Clear all' });

    expect(remove).not.toBe(clear);
  });

  it('tells what is half typed, and ends a tag at a comma or the delimiter it was given', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onInputValueChange = vi.fn();

    render(
      <>
        <TagsInput
          value={[]}
          onValueChange={onValueChange}
          onInputValueChange={onInputValueChange}
          label="Topics"
        />
        <TagsInput
          value={[]}
          onValueChange={onValueChange}
          label="Others"
          delimiter=";"
        />
      </>,
    );

    await user.type(screen.getByLabelText('Topics'), 'a,');

    expect(onInputValueChange).toHaveBeenCalledWith('a');
    expect(onValueChange).toHaveBeenLastCalledWith(['a']);

    await user.type(screen.getByLabelText('Others'), 'b;');

    expect(onValueChange).toHaveBeenLastCalledWith(['b']);
  });

  it('splits what is pasted only when asked to', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const { rerender } = render(
      <TagsInput
        value={[]}
        onValueChange={onValueChange}
        label="Topics"
      />,
    );

    const control = screen.getByLabelText('Topics');

    await user.click(control);
    await user.paste('a,b');

    expect(onValueChange).not.toHaveBeenCalled();

    await user.clear(control);

    rerender(
      <TagsInput
        value={[]}
        onValueChange={onValueChange}
        label="Topics"
        addOnPaste
      />,
    );

    await user.paste('a,b');

    await vi.waitFor(() => {
      expect(onValueChange).toHaveBeenLastCalledWith(['a', 'b']);
    });
  });

  it('stops at its most, unless a caller lets it run over and is told', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onValueInvalid = vi.fn();
    const value = ['react'];

    const { rerender } = render(
      <TagsInput
        value={value}
        onValueChange={onValueChange}
        onValueInvalid={onValueInvalid}
        label="Topics"
        max={1}
      />,
    );

    await user.type(screen.getByLabelText('Topics'), 'zag{Enter}');

    expect(onValueChange).not.toHaveBeenCalled();

    rerender(
      <TagsInput
        value={value}
        onValueChange={onValueChange}
        onValueInvalid={onValueInvalid}
        label="Topics"
        max={1}
        allowOverflow
      />,
    );

    await user.type(screen.getByLabelText('Topics'), '{Enter}');

    expect(onValueChange).toHaveBeenLastCalledWith(['react', 'zag']);
  });

  it('keeps a duplicate, a short tag and what is left behind, each when asked', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const value = ['re'];

    render(
      <TagsInput
        value={value}
        onValueChange={onValueChange}
        label="Topics"
        maxLength={2}
        blurBehavior="add"
        allowDuplicates
      />,
    );

    await user.type(screen.getByLabelText('Topics'), 'react');
    await user.click(document.body);

    await vi.waitFor(() => {
      expect(onValueChange).toHaveBeenLastCalledWith(['re', 're']);
    });
  });

  it('reopens a tag to edit, unless it is told not to', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const value = ['react'];

    const { rerender } = render(
      <TagsInput
        value={value}
        onValueChange={onValueChange}
        label="Topics"
        editable={false}
      />,
    );

    await user.dblClick(screen.getByText('react'));

    const closed = screen.queryByRole('textbox', { name: /^Editing/v });

    expect(closed).toBeNull();

    rerender(
      <TagsInput
        value={value}
        onValueChange={onValueChange}
        label="Topics"
      />,
    );

    await user.dblClick(screen.getByText('react'));

    const edit = await screen.findByRole('textbox', { name: /^Editing/v });

    await user.clear(edit);
    await user.type(edit, 'solid{Enter}');

    expect(onValueChange).toHaveBeenLastCalledWith(['solid']);
  });

  it('puts an id on its box and the form it belongs to on what it posts', () => {
    const { container } = render(
      <TagsInput
        value={[]}
        onValueChange={vi.fn()}
        label="Topics"
        id="topics-box"
        name="topics"
        form="settings"
      />,
    );

    const box = container.querySelector('#topics-box');
    const posted = container.querySelector('input[name="topics"]');

    const control = screen.getByLabelText('Topics');

    expect(box?.contains(control)).toBe(true);
    expect(posted?.getAttribute('form')).toBe('settings');
  });

  it('tells two tags with the same text apart', () => {
    const warn = vi.spyOn(console, 'error').mockReturnValue();
    const value = ['zag', 'zag'];

    render(
      <TagsInput
        value={value}
        onValueChange={vi.fn()}
        label="Topics"
        allowDuplicates
      />,
    );

    expect(warn).not.toHaveBeenCalled();
  });
});
