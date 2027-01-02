import { motionCss, toggle } from '@burni-ui/tokens';
import { FloatingPanel } from '@components/overlays/floating-panel/FloatingPanel.tsx';
import {
  act,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { TRAVEL_CLOCK } from '@utils/animationUtils.ts';
import { noop } from 'es-toolkit';
import { type FC, useState } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

interface Move {
  readonly part: string | undefined;
  readonly keyframes: unknown;
  readonly clock: unknown;
}

const moved = vi.fn<(move: Move) => void>();
const cancel = vi.fn<(part: string | undefined) => void>();

const FADE = {
  duration: toggle.duration * 1000,
  easing: motionCss['motion-toggle-ease'],
};
const BEFORE = new DOMRect(100, 80, 400, 300);
const AFTER = new DOMRect(60, 90, 240, 40);

const panelOf = (): HTMLElement => {
  return screen.getByRole('dialog', { name: 'Build log' });
};

const bodyOf = (): HTMLElement => {
  return screen.getByText('Lines');
};

const place = (box: DOMRect): void => {
  const panel = panelOf();

  vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(box);
};

const ready = async (): Promise<void> => {
  await screen.findByRole('dialog', { name: 'Build log' });
  place(BEFORE);
};

const open = async (): Promise<void> => {
  render(
    <FloatingPanel
      open
      title="Build log"
      onClose={noop}
    >
      Lines
    </FloatingPanel>,
  );

  await ready();
};

const Pinned: FC = () => {
  const [resizable, setResizable] = useState(true);

  return (
    <FloatingPanel
      open
      title="Build log"
      resizable={resizable}
      onClose={noop}
      onStageChange={() => {
        setResizable(false);
      }}
    >
      Lines
    </FloatingPanel>
  );
};

// Measured once as it is left, and once where it lands.
const press = async (name: string, landing: DOMRect): Promise<void> => {
  const panel = panelOf();
  const left = panel.getBoundingClientRect();

  vi.spyOn(panel, 'getBoundingClientRect')
    .mockReturnValueOnce(left)
    .mockReturnValue(landing);

  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
    await Promise.resolve();
  });
};

const ARRIVING: Move = {
  part: undefined,
  keyframes: [{
    opacity: 0,
    offset: 0,
  }],
  clock: FADE,
};

const going = (width: string, height: string, translate: string): Move => {
  const from = {
    width,
    height,
    translate,
    offset: 0,
  };
  const move: Move = {
    part: 'content',
    keyframes: [from],
    clock: TRAVEL_CLOCK,
  };

  return move;
};

const fading = (from: number, to: number): Move => {
  const held = {
    display: 'block',
    overflow: 'hidden',
  };
  const move: Move = {
    part: 'body',
    keyframes: [
      {
        opacity: from,
        ...held,
        offset: 0,
      },
      {
        opacity: to,
        ...held,
      },
    ],
    clock: FADE,
  };

  return move;
};

describe('useStageTravel', () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'animate')
      .mockImplementation(function animate(this: HTMLElement, keyframes, clock) {
        const { part } = this.dataset;
        const animation = new Animation();

        moved({
          part,
          keyframes,
          clock,
        });

        vi.spyOn(animation, 'cancel')
          .mockImplementation(() => {
            cancel(part);
          });

        return animation;
      });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    moved.mockClear();
    cancel.mockClear();
  });

  it('eases the panel from where it stood, its text out and its buttons in', async () => {
    await open();

    expect(moved).not.toHaveBeenCalled();

    bodyOf().style.opacity = '0.5';
    await press('Minimise', AFTER);

    const moves = moved.mock.calls.flat();

    expect(moves).toEqual([
      going('400px', '300px', '40px -10px'),
      fading(0.5, 0),
      ARRIVING,
    ]);

    expect(cancel).not.toHaveBeenCalled();
  });

  it('brings the text back from nothing, and drops the trip still under way', async () => {
    await open();
    await press('Minimise', AFTER);
    moved.mockClear();

    const body = bodyOf();

    vi.spyOn(body, 'checkVisibility').mockReturnValue(false);
    body.style.opacity = '0.5';
    await press('Restore', BEFORE);

    const moves = moved.mock.calls.flat();

    expect(moves).toEqual([
      going('240px', '40px', '-40px 10px'),
      fading(0, 1),
      ARRIVING,
    ]);

    expect(cancel.mock.calls).toEqual([['content'], ['body']]);
  });

  it('eases a panel whose owner takes its buttons away as it goes', async () => {
    render(<Pinned />);
    await ready();
    await press('Maximise', AFTER);

    const parts = moved.mock.calls
      .map(([{ part }]) => {
        return part;
      });

    expect(parts).toEqual(['content', 'body']);
  });

  it('stands still where the panel has left the screen', async () => {
    await open();
    await press('Minimise', new DOMRect());

    expect(moved).not.toHaveBeenCalled();
  });

  it('stands still for a reader who asks for less motion', async () => {
    const query = window.matchMedia('all');

    vi.spyOn(window, 'matchMedia').mockReturnValue(query);
    await open();
    await press('Minimise', AFTER);

    const restore = screen.getByRole('button', { name: 'Restore' });

    expect(restore).toBeDefined();
    expect(moved).not.toHaveBeenCalled();
  });
});
