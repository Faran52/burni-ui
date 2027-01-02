import { Alert } from '@components/feedback/alert/Alert.tsx';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { TOGGLE_CLOCK } from '@utils/animationUtils.ts';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import type { CSSProperties } from 'react';

const moved = vi.fn<(element: Element, keyframes: unknown, clock: unknown) => void>();
const cancel = vi.fn<() => void>();
const onDismiss = vi.fn<() => void>();
const foldings: Animation[] = [];

const COLUMN: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  rowGap: '8px',
};

const close = (): void => {
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
};

const finish = (): void => {
  act(() => {
    for (const folding of foldings) {
      folding.dispatchEvent(new Event('finish'));
    }
  });
};

const draw = (style: CSSProperties = COLUMN): HTMLElement => {
  render(
    <div style={style}>
      <Alert live onDismiss={onDismiss}>disk full</Alert>
    </div>,
  );

  const alert = screen.getByRole('alert');

  alert.style.paddingBlock = '12px';
  vi.spyOn(alert, 'offsetHeight', 'get').mockReturnValue(40);

  return alert;
};

describe('useFoldAway', () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'animate')
      .mockImplementation(function animate(this: Element, keyframes, clock) {
        const folding = new Animation();

        moved(this, keyframes, clock);
        foldings.push(folding);

        vi.spyOn(folding, 'cancel')
          .mockImplementation(() => {
            cancel();
            foldings.splice(foldings.indexOf(folding), 1);
          });

        return folding;
      });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    moved.mockClear();
    cancel.mockClear();
    onDismiss.mockClear();
    foldings.length = 0;
  });

  it.each([
    [
      'a column',
      COLUMN,
      '-8px',
    ],
    [
      'a column with no gap',
      { ...COLUMN, rowGap: 'normal' },
      '0px',
    ],
    [
      'a row',
      { ...COLUMN, flexDirection: 'row' },
      '0px',
    ],
  ] as const)('folds up with the gap it leaves in %s', (_, style, marginEnd) => {
    const alert = draw(style);

    close();

    expect(moved).toHaveBeenCalledExactlyOnceWith(alert, {
      height: ['40px', '0px'],
      minHeight: ['0px', '0px'],
      paddingBlock: ['12px', '0px'],
      marginBlockEnd: ['0px', marginEnd],
      opacity: [
        1,
        0,
        0,
      ],
      overflow: ['clip', 'clip'],
    }, {
      ...TOGGLE_CLOCK,
      fill: 'forwards',
    });
  });

  it('folds up where no element holds it, straight in a shadow root', () => {
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'open' });

    document.body.append(host);
    render(<Alert onDismiss={onDismiss}>disk full</Alert>, { container: shadow });

    const button = shadow.querySelector('button');

    if (button === null) {
      throw new Error('no close button drawn');
    }

    fireEvent.click(button);
    host.remove();

    expect(moved).toHaveBeenCalledExactlyOnceWith(
      shadow.firstElementChild,
      expect.objectContaining({ marginBlockEnd: ['0px', '0px'] }),
      expect.anything(),
    );
  });

  it('tells its owner once it is folded, and folds once however often it is pressed', () => {
    draw();
    close();
    close();

    expect(moved).toHaveBeenCalledTimes(1);
    expect(onDismiss).not.toHaveBeenCalled();

    finish();

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('stands up again where its owner keeps it, and can be closed again', () => {
    draw();
    close();

    expect(cancel).not.toHaveBeenCalled();

    finish();

    expect(cancel).toHaveBeenCalledTimes(1);

    close();
    finish();

    expect(moved).toHaveBeenCalledTimes(2);
    expect(cancel).toHaveBeenCalledTimes(2);
    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it('says nothing for one that the page took away on the way', () => {
    draw();
    close();

    const late = [...foldings];

    cleanup();

    for (const folding of late) {
      folding.dispatchEvent(new Event('finish'));
    }

    expect(late).toHaveLength(1);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('goes at once for a reader who asks for less motion', () => {
    const query = window.matchMedia('all');

    vi.spyOn(window, 'matchMedia').mockReturnValue(query);
    draw();
    close();

    expect(moved).not.toHaveBeenCalled();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
