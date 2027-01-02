import {
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Editable } from './Editable.tsx';

describe('Editable', () => {
  it('reads as text until something asks to change it', () => {
    render(
      <Editable
        value="Indexing run"
        onValueChange={vi.fn()}
        label="Run name"
      />,
    );

    const indexingRunText = screen.getByText('Indexing run');

    expect(indexingRunText).not.toBeNull();

    const named = indexingRunText.hasAttribute('aria-labelledby');

    expect(named).toBe(false);

    const textbox = screen.queryByRole('textbox');

    expect(textbox).toBeNull();
  });

  it.each([
    'focus',
    'click',
    'dblclick',
  ] as const)('is a text box that can be reached but not changed when read only, on %s', async (activationMode) => {
    const user = userEvent.setup();

    render(
      <Editable
        value="Indexing run"
        onValueChange={vi.fn()}
        label="Run name"
        activationMode={activationMode}
        readOnly
      />,
    );

    await user.tab();

    const field = screen.getByRole('textbox', { name: 'Run name' });
    const readOnly = field.getAttribute('aria-readonly');

    expect(document.activeElement).toBe(field);
    expect(readOnly).toBe('true');

    await user.dblClick(field);

    const { textContent } = screen.getByRole('textbox', { name: 'Run name' });

    expect(textContent).toBe('Indexing run');
  });

  it('is out of reach when it is read only and disabled', async () => {
    const user = userEvent.setup();

    render(
      <Editable
        value="Indexing run"
        onValueChange={vi.fn()}
        label="Run name"
        readOnly
        disabled
      />,
    );

    await user.tab();

    expect(document.activeElement).toBe(document.body);
  });

  it('opens the input under the field name, not under the machine default', async () => {
    const user = userEvent.setup();

    render(
      <Editable
        value="Indexing run"
        onValueChange={vi.fn()}
        label="Run name"
      />,
    );

    await user.click(screen.getByText('Indexing run'));

    const runNameTextbox = await screen.findByRole('textbox', { name: 'Run name' });

    expect(runNameTextbox).not.toBeNull();
  });

  it('commits on Enter, which is a different event to typing', async () => {
    const user = userEvent.setup();
    const onValueCommit = vi.fn();

    render(
      <Editable
        value="Indexing run"
        onValueChange={vi.fn()}
        onValueCommit={onValueCommit}
        label="Run name"
        defaultEdit
      />,
    );

    const runNameTextbox = await screen.findByRole('textbox', { name: 'Run name' });

    await user.type(runNameTextbox, '{Enter}');

    expect(onValueCommit).toHaveBeenCalledWith('Indexing run');
  });

  it('puts the old value back on Escape, and says which one that was', async () => {
    const user = userEvent.setup();
    const onValueRevert = vi.fn();

    render(
      <Editable
        value="Indexing run"
        onValueChange={vi.fn()}
        onValueRevert={onValueRevert}
        label="Run name"
      />,
    );

    await user.click(screen.getByText('Indexing run'));

    const runNameTextbox = await screen.findByRole('textbox', { name: 'Run name' });

    await user.type(runNameTextbox, '{Escape}');

    expect(onValueRevert).toHaveBeenCalledWith('Indexing run');
  });

  it('cancels from the trigger a pointer can reach', async () => {
    const user = userEvent.setup();
    const onEditChange = vi.fn();

    render(
      <Editable
        value="Indexing run"
        onValueChange={vi.fn()}
        onEditChange={onEditChange}
        label="Run name"
        defaultEdit
        cancelLabel="Discard"
      />,
    );

    const discardButton = await screen.findByRole('button', { name: 'Discard' });

    await user.click(discardButton);

    expect(onEditChange).toHaveBeenCalledWith(false);
  });

  it('posts under the name it was given', () => {
    render(
      <Editable
        value="Indexing run"
        onValueChange={vi.fn()}
        label="Run name"
        name="run"
        defaultEdit
      />,
    );

    const runNameTextboxName = screen.getByRole('textbox', { name: 'Run name' }).getAttribute('name');

    expect(runNameTextboxName).toBe('run');
  });

  it('is invalid and points at the error it renders', () => {
    render(
      <Editable
        value=""
        onValueChange={vi.fn()}
        label="Run name"
        error="A name is required."
        defaultEdit
      />,
    );

    const control = screen.getByRole('textbox', { name: 'Run name' });
    const alert = screen.getByRole('alert');

    const controlInvalid = control.getAttribute('aria-invalid');

    expect(controlInvalid).toBe('true');

    const controlErrormessage = control.getAttribute('aria-errormessage');

    expect(controlErrormessage).toBe(alert.id);
  });

  it('reports the text while it is being typed, before anything commits it', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Editable
        value=""
        onValueChange={onValueChange}
        label="Run name"
        defaultEdit
      />,
    );

    await user.type(screen.getByRole('textbox', { name: 'Run name' }), 'n');

    expect(onValueChange).toHaveBeenCalledWith('n');
  });

  it('keeps editing when its caller refuses a press outside it', async () => {
    const user = userEvent.setup();
    const onEditChange = vi.fn();

    render(
      <>
        <Editable
          value="Nightly"
          onValueChange={vi.fn()}
          label="Run name"
          defaultEdit
          onEditChange={onEditChange}
          onInteractOutside={(event) => {
            event.preventDefault();
          }}
        />
        <button type="button">Outside</button>
      </>,
    );

    await user.click(screen.getByRole('button', { name: 'Outside' }));

    expect(onEditChange).not.toHaveBeenCalled();
  });

  it.each(['click', 'dblclick'] as const)('names an empty button opened by %s', (activationMode) => {
    render(
      <Editable
        value=""
        onValueChange={vi.fn()}
        label="Run name"
        activationMode={activationMode}
      />,
    );

    const runNameButton = screen.queryByRole('button', { name: 'Run name' });

    expect(runNameButton).not.toBeNull();
  });

  it('gives focus to whatever its caller names instead', async () => {
    const user = userEvent.setup();

    render(
      <>
        <Editable
          value="Nightly"
          onValueChange={vi.fn()}
          label="Run name"
          activationMode="click"
          defaultEdit
          finalFocusEl={() => {
            return screen.getByRole('button', { name: 'Next' });
          }}
        />
        <button type="button">Next</button>
      </>,
    );

    const runNameTextbox = await screen.findByRole('textbox', { name: 'Run name' });

    await user.type(runNameTextbox, '{Enter}');

    const nextButton = screen.getByRole('button', { name: 'Next' });

    await waitFor(() => {
      expect(document.activeElement).toBe(nextButton);
    });
  });

  it('stays closed after an edit when it is focus that opens it', async () => {
    const user = userEvent.setup();
    const onEditChange = vi.fn();

    render(
      <Editable
        value="Nightly"
        onValueChange={vi.fn()}
        onEditChange={onEditChange}
        label="Run name"
        defaultEdit
      />,
    );

    const runNameTextbox = await screen.findByRole('textbox', { name: 'Run name' });

    await user.type(runNameTextbox, '{Enter}');
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);

    expect(onEditChange.mock.calls).toEqual([[false]]);
  });

  it('selects the text it opens on, unless told to leave it', async () => {
    const { rerender } = render(
      <Editable
        key="all"
        value="Nightly"
        onValueChange={vi.fn()}
        label="Run name"
        defaultEdit
      />,
    );

    const selected = (): number => {
      const box = screen.getByRole<HTMLInputElement>('textbox', { name: 'Run name' });

      return Number(box.selectionEnd) - Number(box.selectionStart);
    };

    await waitFor(() => {
      const whole = selected();

      expect(whole).toBe(7);
    });

    rerender(
      <Editable
        key="none"
        value="Nightly"
        onValueChange={vi.fn()}
        label="Run name"
        defaultEdit
        selectOnFocus={false}
      />,
    );

    const runNameTextbox = screen.getByRole('textbox', { name: 'Run name' });

    await waitFor(() => {
      expect(document.activeElement).toBe(runNameTextbox);
    });

    const none = selected();

    expect(none).toBe(0);
  });

  it('gives the focus back to its text after an edit', async () => {
    const user = userEvent.setup();

    render(
      <Editable
        value="Nightly"
        onValueChange={vi.fn()}
        label="Run name"
        activationMode="click"
        defaultEdit
      />,
    );

    const runNameTextbox = await screen.findByRole('textbox', { name: 'Run name' });

    await user.type(runNameTextbox, '{Enter}');

    await waitFor(() => {
      expect(document.activeElement?.textContent).toBe('Nightly');
    });
  });
});
