import { Alert, Stack } from '@burni-ui/react';
import {
  type CSSProperties,
  type FC,
  useState,
} from 'react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  still,
} from '../utils/lookUtils.ts';

interface NoticesProps {
  readonly direction?: 'column' | 'row' | undefined;
}

const ALERT = '.burni-alert';
const CLOSE = '.burni-alert__close button';
const NEXT = '#next';
const HALF = 0.5;
const FLUSH = { margin: 0 };
const COLUMN: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
};
const ALMOST = 0.999;

const stage = createStage();

const Notices: FC<NoticesProps> = ({ direction = 'column' }) => {
  const [shown, setShown] = useState(true);

  const dismiss = (): void => {
    setShown(false);
  };

  return (
    <Stack gap="md" direction={direction}>
      {shown && <Alert title="Version 2 is out" onDismiss={dismiss}>Reload the page.</Alert>}
      <p id="next" style={FLUSH}>Next</p>
    </Stack>
  );
};

const folding = async (): Promise<Animation> => {
  const found = await vi.waitFor(() => {
    const [animation] = one(ALERT)
      .getAnimations()
      .filter((running) => {
        return !(running instanceof CSSTransition);
      });

    if (animation === undefined) {
      throw new Error('The alert is not folding.');
    }

    return animation;
  });

  found.pause();

  return found;
};

const seek = (animation: Animation, share: number): void => {
  const { duration } = animation.effect?.getComputedTiming() ?? {};

  animation.currentTime = Number(duration) * share;
};

const top = (selector: string): number => {
  return one(selector).getBoundingClientRect().top;
};

describe('an alert that is dismissed', () => {
  it('folds up and leaves what follows where it will stand', async () => {
    await stage.draw(<Notices />);

    const { offsetHeight: whole } = one(ALERT);

    const close = one(CLOSE);

    await userEvent.click(close);

    const animation = await folding();

    seek(animation, HALF);

    const { offsetHeight: half } = one(ALERT);

    seek(animation, ALMOST);

    const folded = top(NEXT);

    animation.finish();

    await vi.waitFor(() => {
      const alerts = all(ALERT);

      expect(alerts).toHaveLength(0);
    });

    const off = Math.abs(folded - top(NEXT));

    expect(half).toBeGreaterThan(0);
    expect(half).toBeLessThan(whole);
    expect(off).toBeLessThan(1);
  });

  it('keeps to its own height beside others in a row', async () => {
    await stage.draw(<Notices direction="row" />);
    const close = one(CLOSE);

    await userEvent.click(close);

    const animation = await folding();

    seek(animation, HALF);

    const { marginBlockEnd } = getComputedStyle(one(ALERT));

    animation.finish();

    expect(marginBlockEnd).toBe('0px');
  });

  it('pulls nothing up in a column with no gap', async () => {
    await stage.draw(<div style={COLUMN}><Alert onDismiss={vi.fn()}>Disk full.</Alert></div>);
    one(CLOSE).click();

    const animation = await folding();

    seek(animation, HALF);

    const { marginBlockEnd } = getComputedStyle(one(ALERT));

    expect(marginBlockEnd).toBe('0px');
  });

  it('tells the page once, however often the button is pressed, and stands up again if it is kept', async () => {
    const onDismiss = vi.fn();

    await stage.draw(<Alert onDismiss={onDismiss}>Disk full.</Alert>);

    const { offsetHeight: whole } = one(ALERT);
    const button = one(CLOSE);

    button.click();
    button.click();

    const early = onDismiss.mock.calls.length;

    const animation = await folding();

    animation.finish();

    await vi.waitFor(() => {
      expect(onDismiss).toHaveBeenCalledOnce();
    });

    await still(ALERT);

    expect(early).toBe(0);
    expect(one(ALERT).offsetHeight).toBe(whole);
  });

  it('says nothing if the page took it away meanwhile', async () => {
    const onDismiss = vi.fn();

    await stage.draw(<Alert onDismiss={onDismiss}>Disk full.</Alert>);
    one(CLOSE).click();

    const animation = await folding();
    const finished = new Promise((resolve) => {
      animation.addEventListener('finish', resolve);
    });

    await stage.draw(null);
    animation.finish();
    await finished;

    expect(onDismiss).not.toHaveBeenCalled();
  });
});
