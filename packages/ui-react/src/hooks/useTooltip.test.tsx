import { part, surface } from '@burni-ui/design';
import { Material } from '@components/layout/material/Material.tsx';
import {
  act,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  expect,
  it,
  vi,
} from 'vitest';

import { useTooltip } from './useTooltip.tsx';

import type { FC } from 'react';

const Path: FC = () => {
  const { control, surface } = useTooltip({
    content: '/Users/ada/projects/engine',
    openDelay: 0,
  });

  return (
    <>
      <span {...control}>engine</span>
      {surface}
    </>
  );
};

it('hangs on an element that is not a button', async () => {
  const user = userEvent.setup();

  render(<Path />);

  await user.hover(screen.getByText('engine'));

  const tip = await screen.findByRole('tooltip');

  expect(tip.textContent).toBe('/Users/ada/projects/engine');
});

const DAYS: Readonly<Record<string, string>> = {
  monday: '12 runs',
  tuesday: '3 runs',
};

const Week: FC = () => {
  const { controlFor, surface } = useTooltip({
    content: (day) => {
      return DAYS[day];
    },
    openDelay: 0,
  });

  return (
    <>
      <span {...controlFor('monday')}>Mon</span>
      <span {...controlFor('tuesday')}>Tue</span>
      {surface}
    </>
  );
};

it('serves many elements, and says what belongs to the one it shows for', async () => {
  const user = userEvent.setup();

  render(<Week />);

  await user.hover(screen.getByText('Mon'));

  const tip = await screen.findByRole('tooltip');

  expect(tip.textContent).toBe('12 runs');

  await user.hover(screen.getByText('Tue'));

  await waitFor(() => {
    expect(tip.textContent).toBe('3 runs');
  });
});

const Bar: FC = () => {
  const undo = useTooltip({ content: 'Undo the edit' });
  const redo = useTooltip({ content: 'Redo the edit' });

  return (
    <>
      <button type="button" {...undo.control}>Undo</button>
      <button type="button" {...redo.control}>Redo</button>
      {undo.surface}
      {redo.surface}
    </>
  );
};

it('hands over to the next one when a key moves the focus by script', async () => {
  const user = userEvent.setup();

  render(<Bar />);
  await user.tab();

  const first = await screen.findByRole('tooltip');

  expect(first.textContent).toBe('Undo the edit');

  await act(async () => {
    screen
      .getByText('Redo')
      .focus();

    await Promise.resolve();
  });

  await waitFor(() => {
    const shown = screen
      .getAllByRole('tooltip')
      .map((tip) => {
        return tip.textContent;
      });

    expect(shown).toEqual(['Redo the edit']);
  });
});

const Row: FC = () => {
  const { surface: tip } = useTooltip({
    'content': 'The whole of its name',
    'id': 'whole',
    'ids': { trigger: 'row' },
    'aria-label': 'Its name',
    'data-shade': 'dark',
    'open': true,
  });

  return (
    <>
      <span id="row">The whole</span>
      {tip}
    </>
  );
};

it('hangs on the element whose id it is given, and keeps its own', async () => {
  const anchored = vi.spyOn(document, 'getElementById');

  render(<Row />);

  const tip = await screen.findByRole('tooltip');

  await waitFor(() => {
    expect(anchored).toHaveBeenCalledWith('row');
  });

  const name = tip.getAttribute('aria-label');

  expect(tip.id).toBe('whole');
  expect(name).toBe('Its name');
  expect(tip.dataset.shade).toBe('dark');
});

it('asks for the content of an element only once it shows for one', async () => {
  const user = userEvent.setup();
  const content = vi.fn(() => {
    return '12 runs';
  });

  const Day: FC = () => {
    const { controlFor, surface: tip } = useTooltip({
      content,
      openDelay: 0,
    });

    return (
      <>
        <span {...controlFor('monday')}>Mon</span>
        {tip}
      </>
    );
  };

  render(<Day />);

  const early = content.mock.calls.length;

  await user.hover(screen.getByText('Mon'));
  await screen.findByRole('tooltip');

  expect(early).toBe(0);
  expect(content).toHaveBeenLastCalledWith('monday');
});

it('opens over its element, where the window puts it', async () => {
  const user = userEvent.setup();

  render(<Path />);
  await user.hover(screen.getByText('engine'));

  const tip = await screen.findByRole('tooltip');

  await waitFor(() => {
    expect(tip.dataset.placement).toBe('top');
  });

  expect(tip.parentElement?.style.position).toBe('fixed');
});

it('is flat in the flat tier alone', () => {
  const flat = part('', surface.arrowTipFlat).className.split(' ');

  const wornFlat = (): boolean => {
    const tip = document.querySelector('.burni-popup__arrow-tip');

    return flat
      .every((name) => {
        return tip?.classList.contains(name) === true;
      });
  };

  const { unmount } = render(<Row />);
  const chrome = wornFlat();

  unmount();
  render(<Material tier="flat"><Row /></Material>);

  const inFlat = wornFlat();

  expect(chrome).toBe(false);
  expect(inFlat).toBe(true);
});
