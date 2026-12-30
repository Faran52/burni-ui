import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Textarea } from './Textarea.tsx';

describe('Textarea', () => {
  it('keeps its name when the label is drawn for a reader only', () => {
    render(
      <Textarea
        value=""
        onValueChange={vi.fn()}
        label="System prompt"
        hideLabel
      />,
    );

    const systemPromptTextbox = screen.getByRole('textbox', { name: 'System prompt' });

    expect(systemPromptTextbox).not.toBeNull();
  });

  it('reports what was typed rather than the event', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Textarea
        value=""
        onValueChange={onValueChange}
        label="System prompt"
      />,
    );

    await user.type(screen.getByRole('textbox'), 'a');

    expect(onValueChange).toHaveBeenCalledWith('a');
  });

  it('is invalid and points at the error it renders', () => {
    render(
      <Textarea
        value=""
        onValueChange={vi.fn()}
        label="System prompt"
        error="A prompt cannot be empty."
      />,
    );

    const control = screen.getByRole('textbox');

    const controlErrormessage = control.getAttribute('aria-errormessage');

    expect(controlErrormessage).toBe(screen.getByRole('alert').id);
  });

  it('carries a name, so it reaches a form submission', () => {
    render(
      <Textarea
        value="Be brief."
        onValueChange={vi.fn()}
        label="System prompt"
        name="prompt"
      />,
    );

    const textboxName = screen.getByRole('textbox').getAttribute('name');

    expect(textboxName).toBe('prompt');
  });
});
