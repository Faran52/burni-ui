import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Steps } from './Steps.tsx';

const steps = [
  {
    title: 'Scope',
    content: 'Which sessions the run covers.',
  },
  {
    title: 'Schedule',
    content: 'When it runs.',
  },
  {
    title: 'Review',
    content: 'What it will do.',
  },
];

describe('Steps', () => {
  it('marks where the reader is, and shows only that panel', () => {
    render(<Steps steps={steps} defaultStep={1} />);

    const scheduleTabSelected = screen.getByRole('tab', { name: 'Schedule' }).getAttribute('aria-selected');

    expect(scheduleTabSelected).toBe('true');
    expect(screen.getByRole('tabpanel').textContent).toBe('When it runs.');
  });

  it('says which step is current on its tab, the one child a tablist allows', () => {
    const { container } = render(<Steps steps={steps} defaultStep={1} />);

    const scheduleTabCurrent = screen.getByRole('tab', { name: 'Schedule' }).getAttribute('aria-current');

    expect(scheduleTabCurrent).toBe('step');

    const currentElements = container.querySelectorAll('[aria-current]');

    expect(currentElements).toHaveLength(1);
  });

  it('moves on when the reader asks for the next one', async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn();

    render(
      <Steps
        steps={steps}
        onStepChange={onStepChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(onStepChange).toHaveBeenCalledWith(1);
  });

  it('jumps to a step that was pressed, unless the steps are taken in order', async () => {
    const user = userEvent.setup();
    const free = vi.fn();
    const ordered = vi.fn();

    const { unmount } = render(
      <Steps
        steps={steps}
        onStepChange={free}
      />,
    );

    await user.click(screen.getByRole('tab', { name: 'Review' }));

    expect(free).toHaveBeenCalledWith(2);

    unmount();

    render(
      <Steps
        steps={steps}
        linear
        onStepChange={ordered}
      />,
    );

    await user.click(screen.getByRole('tab', { name: 'Review' }));

    expect(ordered).not.toHaveBeenCalled();
  });

  it('says it is done once the last step is left behind', async () => {
    const user = userEvent.setup();
    const onStepComplete = vi.fn();

    render(
      <Steps
        steps={steps}
        defaultStep={2}
        onStepComplete={onStepComplete}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(onStepComplete).toHaveBeenCalledOnce();
  });

  it('will not go back from the first step', () => {
    render(<Steps steps={steps} />);

    const isBackButtonDisabled = screen.getByRole('button', { name: 'Back' }).hasAttribute('disabled');

    expect(isBackButtonDisabled).toBe(true);
  });

  it('blocks a step forward while the one it is on is invalid', async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn();
    const onStepInvalid = vi.fn();

    render(
      <Steps
        steps={steps}
        linear
        isStepValid={(index) => {
          return index !== 0;
        }}
        onStepChange={onStepChange}
        onStepInvalid={onStepInvalid}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(onStepChange).not.toHaveBeenCalled();
    expect(onStepInvalid).toHaveBeenCalledOnce();
  });
});
