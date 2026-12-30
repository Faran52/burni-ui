import {
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  type FC,
  type ReactElement,
  type ReactNode,
  useState,
} from 'react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  Tour,
  type TourProps,
  type TourStep,
} from './Tour.tsx';

interface OwnerProps extends Partial<TourProps> {
  // How many closes the owner turns down.
  readonly refusals?: number;
  readonly filter?: boolean;
}

const target = (id: string) => {
  return (): HTMLElement | null => {
    return document.querySelector<HTMLElement>(`#${id}`);
  };
};

const STEPS: readonly TourStep[] = [
  {
    id: 'welcome',
    title: 'Welcome',
    detail: 'A short look round.',
  },
  {
    id: 'runs',
    title: 'Runs',
    detail: 'Every run is listed here.',
    target: target('runs'),
  },
  {
    id: 'filter',
    title: 'Filter',
    detail: 'Fewer of them.',
    target: target('filter'),
  },
];

const Owner: FC<OwnerProps> = ({
  refusals = 0,
  filter = true,
  onClose,
  ...props
}) => {
  const [open, setOpen] = useState(false);
  const [left, setLeft] = useState(refusals);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
      >
        Start
      </button>
      <button type="button" id="runs">All runs</button>
      {filter && <button type="button" id="filter">Fewer runs</button>}
      <Tour
        steps={STEPS}
        open={open}
        onClose={() => {
          onClose?.();
          setLeft(left - 1);
          setOpen(left > 0);
        }}
        {...props}
      />
    </>
  );
};

const press = async (name: string): Promise<void> => {
  const user = userEvent.setup();
  const button = screen.getByRole('button', { name });

  await user.click(button);
};

// Away from the corner, which is where a target without a layout stands.
const pressBeside = async (): Promise<void> => {
  const user = userEvent.setup();

  await user.pointer({
    keys: '[MouseLeft]',
    target: document.body,
    coords: {
      clientX: 50,
      clientY: 50,
    },
  });
};

const key = async (keys: string): Promise<void> => {
  const user = userEvent.setup();

  await user.keyboard(keys);
};

const at = async (name: string): Promise<HTMLElement> => {
  const card = await screen.findByRole('dialog', { name });

  await waitFor(() => {
    const holds = card.contains(document.activeElement);

    expect(holds).toBe(true);
  });

  return card;
};

const start = async (): Promise<HTMLElement> => {
  await press('Start');

  return at('Welcome');
};

const frames = async (): Promise<void> => {
  for (let frame = 0; frame < 10; frame += 1) {
    await new Promise(requestAnimationFrame);
  }
};

const gone = async (): Promise<void> => {
  await waitFor(() => {
    const card = screen.queryByRole('dialog');

    expect(card).toBeNull();
  });
};

// Where the focus is, by the name of what has it.
const holder = (): string | null | undefined => {
  return document.activeElement?.textContent;
};

const givenBack = async (): Promise<void> => {
  await waitFor(() => {
    const name = holder();

    expect(name).toBe('Start');
  });
};

const offered = (card: HTMLElement): (string | null)[] => {
  return within(card)
    .getAllByRole('button')
    .map((button) => {
      return button.textContent;
    });
};

const lit = (): string[] => {
  const targets = document.querySelectorAll('[data-tour-highlighted]');

  return Array
    .from(targets)
    .map((element) => {
      return element.id;
    });
};

describe('Tour', () => {
  it('goes there and back, one step at a time, and says how far it is', async () => {
    render(<Owner />);

    const welcome = await start();
    const first = offered(welcome);

    within(welcome).getByText('1 of 3');
    within(welcome).getByText('A short look round.');
    expect(first).toEqual(['Skip', 'Next']);

    await press('Next');

    const runs = await at('Runs');
    const second = offered(runs);
    const target = lit();

    within(runs).getByText('2 of 3');

    expect(second).toEqual([
      'Skip',
      'Back',
      'Next',
    ]);

    expect(target).toEqual(['runs']);

    await press('Next');

    const filter = await at('Filter');
    const last = offered(filter);

    expect(last).toEqual(['Back', 'Done']);

    await press('Back');
    await at('Runs');
  });

  it('closes once when it is finished, and stays closed', async () => {
    const onClose = vi.fn();

    render(<Owner onClose={onClose} />);

    await start();
    await press('Next');
    await at('Runs');
    await press('Next');
    await at('Filter');
    await press('Done');
    await gone();
    await givenBack();
    await frames();

    const card = screen.queryByRole('dialog');
    const target = lit();

    expect(card).toBeNull();
    expect(target).toEqual([]);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes when it is skipped or dismissed, and starts again from the first step', async () => {
    const onClose = vi.fn();

    render(<Owner onClose={onClose} />);

    await start();
    await press('Next');
    await at('Runs');
    await press('Skip');
    await gone();
    await givenBack();
    await start();
    await key('{Escape}');
    await gone();
    await givenBack();

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('is closed by its owner without being told of it', async () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Tour
        open
        steps={STEPS}
        onClose={onClose}
      />,
    );

    await at('Welcome');

    rerender(
      <Tour
        open={false}
        steps={STEPS}
        onClose={onClose}
      />,
    );

    await gone();

    expect(onClose).not.toHaveBeenCalled();
  });

  it('stays on its step when the owner will not close it, and still gives the focus back', async () => {
    render(<Owner refusals={1} />);

    await start();
    await press('Next');
    await at('Runs');
    await press('Skip');
    await frames();
    await at('Runs');
    await press('Skip');
    await gone();
    await givenBack();

    const target = lit();

    expect(target).toEqual([]);
  });

  it('gives the focus back when it is taken off the page while open', async () => {
    const page = (tour: ReactNode): ReactElement => {
      return (
        <>
          <button type="button">Start</button>
          {tour}
        </>
      );
    };

    const { rerender } = render(page(null));

    await key('{Tab}');

    rerender(page(
      <Tour
        open
        steps={STEPS}
        onClose={vi.fn()}
      />,
    ));

    await at('Welcome');
    rerender(page(null));
    await givenBack();

    const card = screen.queryByRole('dialog');

    expect(card).toBeNull();
  });

  it('shows a step whose target is missing, and finds it once it is there', async () => {
    const { rerender } = render(<Owner filter={false} />);

    await start();
    await press('Next');
    await at('Runs');
    await press('Next');

    const filter = await at('Filter');
    const missing = lit();

    within(filter).getByText('3 of 3');
    expect(missing).toEqual([]);

    await press('Back');
    await at('Runs');
    rerender(<Owner filter />);
    await press('Next');
    await at('Filter');

    const found = lit();

    expect(found).toEqual(['filter']);
  });

  it('keeps the focus when the button that had it goes', async () => {
    render(<Owner />);

    await start();
    await press('Next');
    await at('Runs');
    await press('Back');

    const card = await at('Welcome');

    expect(document.activeElement).toBe(card);
  });

  it('is walked by the arrow keys', async () => {
    render(<Owner />);

    await start();
    await key('{ArrowRight}');

    const runs = await at('Runs');

    within(runs).getByText('2 of 3');
    await key('{ArrowLeft}');

    const welcome = await at('Welcome');

    expect(document.activeElement).toBe(welcome);
  });

  it('stays open when the page beside it is pressed, unless it is told to close', async () => {
    const onClose = vi.fn();
    const { rerender } = render(<Owner onClose={onClose} />);

    await start();
    await frames();
    await pressBeside();
    await frames();

    expect(onClose).not.toHaveBeenCalled();

    rerender(<Owner closeOnInteractOutside onClose={onClose} />);
    await frames();
    await pressBeside();
    await gone();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('takes its own words, and follows them while it is open', async () => {
    const stepLabel = (current: number, total: number): string => {
      return `Step ${String(current)}/${String(total)}`;
    };

    const { rerender } = render(
      <Owner
        nextLabel="On"
        skipLabel="Not now"
        progressLabel={stepLabel}
      />,
    );

    const card = await start();
    const words = offered(card);
    const renamed = STEPS
      .map((step) => {
        const next = {
          ...step,
          title: `${step.title}!`,
        };

        return next;
      });

    within(card).getByText('Step 1/3');
    expect(words).toEqual(['Not now', 'On']);

    rerender(
      <Owner
        steps={renamed}
        previousLabel="Before"
        doneLabel="Finish"
      />,
    );

    await at('Welcome!');
    await press('Next');
    await at('Runs!');
    await press('Next');

    const last = await at('Filter!');
    const lastWords = offered(last);

    expect(lastWords).toEqual(['Before', 'Finish']);
  });

  it('draws nothing without steps', async () => {
    const none: readonly TourStep[] = [];

    render(<Owner steps={none} />);

    await press('Start');
    await frames();

    const card = screen.queryByRole('dialog');

    expect(card).toBeNull();
  });
});
