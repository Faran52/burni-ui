import {
  dialogStyles,
  part,
  type StyleArg,
  surface,
  tourStyles as styles,
} from '@burni-ui/design';
import {
  act,
  fireEvent,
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
  afterEach,
  describe,
  expect,
  it,
  type MockInstance,
  vi,
} from 'vitest';

import { Material } from '../../layout/material/Material.tsx';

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

const givenBack = async (): Promise<void> => {
  await waitFor(() => {
    const button = screen.getByRole('button', { name: 'Start' });

    expect(document.activeElement).toBe(button);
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

const partOf = (name: string): HTMLElement | null => {
  return document.querySelector<HTMLElement>(`.burni-tour__${name}`);
};

const wears = (element: Element | null, ...worn: readonly StyleArg[]): boolean => {
  return part('', ...worn).className
    .trim()
    .split(' ')
    .every((name) => {
      return element?.classList.contains(name);
    });
};

// happy-dom lays nothing out: every box is this one, and a card has to have a width to glide.
const layOut = (): MockInstance<Element['animate']> => {
  const glide = new Animation();

  vi.spyOn(glide, 'cancel')
    .mockReturnValue(undefined);

  vi.spyOn(Element.prototype, 'getBoundingClientRect')
    .mockImplementation(() => {
      return new DOMRect(20, 30, 200, 100);
    });

  return vi.spyOn(Element.prototype, 'animate')
    .mockReturnValue(glide);
};

const PAGE_HEIGHT = 5000;

afterEach(() => {
  vi.restoreAllMocks();
});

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

  it('leaves no frame behind when it is taken off the page at once', () => {
    const waiting = new Set<number>();
    let last = 0;

    vi.spyOn(window, 'requestAnimationFrame')
      .mockImplementation(() => {
        last += 1;
        waiting.add(last);

        return last;
      });

    vi.spyOn(window, 'cancelAnimationFrame')
      .mockImplementation((frame) => {
        waiting.delete(frame);
      });

    const { unmount } = render(
      <Tour
        open
        steps={STEPS}
        onClose={vi.fn()}
      />,
    );
    const { size: asked } = waiting;

    unmount();

    expect(asked).toBeGreaterThan(0);
    expect(waiting.size).toBe(0);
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

  it('follows the steps its owner changed before opening it', async () => {
    const { rerender } = render(<Owner />);
    const fewer = STEPS.slice(1);

    await frames();
    rerender(<Owner steps={fewer} />);
    await press('Start');

    const card = await at('Runs');
    const count = within(card).queryByText('1 of 2');

    expect(count).not.toBeNull();
  });

  it('tells its owner of each step, and glides its card there', async () => {
    const onStepChange = vi.fn();
    const animate = layOut();
    render(<Owner onStepChange={onStepChange} />);

    await start();
    await frames();

    const still = animate.mock.calls.length;

    await press('Next');

    const card = await at('Runs');

    await frames();

    const moved = animate.mock.contexts;
    const second: unknown = expect.objectContaining({ stepId: 'runs' });

    expect(still).toBe(0);
    expect(moved).toContain(card);
    expect(onStepChange).toHaveBeenLastCalledWith(second);
  });

  it('lights its target a little wider than it is, and dims the whole page round it', async () => {
    layOut();

    vi.spyOn(document.documentElement, 'scrollHeight', 'get')
      .mockReturnValue(PAGE_HEIGHT);

    render(<Owner />);

    await start();
    await frames();

    const unlit = partOf('spotlight');
    const screenful = partOf('scrim')?.style.height;
    const centred = wears(partOf('positioner'), styles.centred);

    expect(unlit).toBeNull();
    expect(screenful).toBe('');
    expect(centred).toBe(true);

    await press('Next');
    await at('Runs');
    await frames();

    const light = partOf('spotlight');
    const dimmed = partOf('scrim');
    const size = [
      light?.style.getPropertyValue('--spotlight-width'),
      light?.style.getPropertyValue('--spotlight-height'),
    ];
    const hidden = [light?.hidden, dimmed?.hidden];
    const aside = wears(partOf('positioner'), styles.centred);

    expect(size).toEqual(['212px', '112px']);
    expect(dimmed?.style.height).toBe(`${String(PAGE_HEIGHT)}px`);
    expect(hidden).toEqual([false, false]);
    expect(aside).toBe(false);
  });

  it('leaves its target in use, unless it is told not to', async () => {
    const { rerender } = render(<Owner />);

    await start();
    await press('Next');
    await at('Runs');

    const runs = document.querySelector<HTMLElement>('#runs');
    const used = runs?.inert;

    await press('Skip');
    await gone();
    rerender(<Owner preventInteraction />);
    await start();
    await press('Next');
    await at('Runs');

    expect(used).toBe(false);
    expect(runs?.inert).toBe(true);
  });

  it('takes and gives back the focus without moving the page', async () => {
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    const { rerender } = render(
      <>
        <button type="button">Start</button>
        <Tour
          open={false}
          steps={STEPS}
          onClose={vi.fn()}
        />
      </>,
    );

    await key('{Tab}');

    rerender(
      <>
        <button type="button">Start</button>
        <Tour
          open
          steps={STEPS}
          onClose={vi.fn()}
        />
      </>,
    );

    await at('Welcome');
    await frames();
    focus.mockClear();
    await press('Next');
    await at('Runs');
    await press('Back');
    await at('Welcome');
    rerender(<button type="button">Start</button>);
    await givenBack();

    const { calls, contexts } = focus.mock;
    const onCard = calls
      .filter((call, index) => {
        const element = contexts[index];

        return element instanceof Element && element.matches('.burni-tour');
      });
    const quiet = onCard
      .every(([options]) => {
        return options?.preventScroll;
      });

    expect(onCard).not.toHaveLength(0);
    expect(quiet).toBe(true);
    expect(focus).toHaveBeenLastCalledWith({ preventScroll: true });
  });

  it('fills its progress, from the side the words start on', async () => {
    const { rerender } = render(<Owner />);

    await start();
    await press('Next');
    await at('Runs');

    const fill = partOf('fill');
    const ahead = wears(fill, styles.fillRtl);

    expect(fill?.style.scale).toBe(`${String(2 / 3)} 1`);
    expect(ahead).toBe(false);

    rerender(<Material dir="rtl"><Owner /></Material>);
    await start();

    const back = wears(partOf('fill'), styles.fillRtl);

    expect(back).toBe(true);
  });

  it('shows no progress when it has only one step', async () => {
    const one = STEPS.slice(0, 1);

    render(<Owner steps={one} />);

    await start();

    const track = partOf('track');

    expect(track).toBeNull();
  });

  it('names its parts for the styles of an app', async () => {
    render(<Owner className="mine" />);

    await start();
    await press('Next');
    await at('Runs');

    const named = [
      'scrim',
      'spotlight',
      'positioner',
      'progress',
      'track',
      'fill',
      'foot',
      'title',
      'detail',
    ]
      .filter((name) => {
        return partOf(name) === null;
      });
    const root = document.querySelector('.burni-tour.mine');

    expect(named).toEqual([]);
    expect(root).not.toBeNull();
  });

  it('is glass, and solid on a flat page', async () => {
    const { rerender } = render(<Owner />);
    const glass = await start();
    const bent = wears(glass, surface.flat);

    rerender(<Material tier="flat"><Owner /></Material>);

    const flat = await start();
    const solid = wears(flat, surface.flat);

    expect(bent).toBe(false);
    expect(solid).toBe(true);
  });

  it('stays until it has faded out', async () => {
    render(<Owner />);

    await start();
    await press('Next');

    const card = await at('Runs');
    const scrim = partOf('scrim');
    const light = partOf('spotlight');
    const arrived = [
      wears(card, surface.leaving),
      wears(card, surface.slab, dialogStyles.arriving),
      wears(scrim, dialogStyles.dimming, dialogStyles.arriving),
      wears(light, styles.lighting, dialogStyles.arriving),
    ];

    await frames();

    const fade = Object.assign(new Animation(), { animationName: 'fade' });

    vi.spyOn(fade, 'playState', 'get')
      .mockReturnValue('running');

    vi.spyOn(card, 'getAnimations')
      .mockReturnValue([fade]);

    card.style.animationName = 'fade';
    card.style.animationDuration = '1s';
    await press('Skip');
    await frames();

    const leaving = [
      wears(card, surface.slabGone, surface.leaving, dialogStyles.leaving),
      wears(scrim, surface.fadeGone, dialogStyles.leaving),
      wears(light, surface.fadeGone, dialogStyles.leaving),
    ];

    expect(arrived).toEqual([
      false,
      true,
      true,
      true,
    ]);

    expect(leaving).toEqual([
      true,
      true,
      true,
    ]);

    expect(card.isConnected).toBe(true);
    expect(card.hidden).toBe(false);

    act(() => {
      fireEvent.animationEnd(card);
    });

    await gone();
  });
});
