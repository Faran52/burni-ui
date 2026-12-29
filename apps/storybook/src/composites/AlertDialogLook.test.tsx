import { AlertDialog, type AlertDialogProps } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const ROOT = '.burni-dialog';
const SCRIM = '.burni-dialog__scrim';
const NOTE = '.burni-dialog__note';
const ACTIONS = '.burni-dialog__foot .burni-button';
const SIZES = [
  undefined,
  'md',
  'lg',
] as const;
const CORNER = {
  force: true,
  position: {
    x: 5,
    y: 5,
  },
};

const variantOf = ({ dataset }: HTMLElement): string | undefined => {
  return dataset.variant;
};

let drawn = 0;

const draw = async (props: Partial<AlertDialogProps> = {}): Promise<void> => {
  drawn += 1;

  await stage.draw(
    <AlertDialog
      key={drawn}
      open
      title="Delete every session?"
      description="This cannot be undone."
      confirmLabel="Delete them"
      onClose={vi.fn()}
      onConfirm={vi.fn()}
      {...props}
    />,
  );
};

// The dialog's own rise, since a busy button's spinner never settles.
const settle = async (): Promise<void> => {
  await expect.poll(() => {
    return one(ROOT).getAnimations().length;
  }).toBe(0);
};

describe('AlertDialog', () => {
  it('is a small dialog unless it is given another size', async () => {
    await page.viewport(900, 700);

    const widths: number[] = [];

    for (const size of SIZES) {
      await draw({ size });

      const { offsetWidth } = one(ROOT);

      widths.push(offsetWidth);
    }

    expect(widths).toEqual([
      360,
      440,
      640,
    ]);
  });

  it('asks, explains and shows what is about to go, in that order', async () => {
    const children = <p className="going">Twelve sessions</p>;

    await draw({ children });
    await settle();

    const tops = [
      '.burni-dialog__title',
      NOTE,
      '.going',
      '.burni-dialog__foot',
    ]
      .map((selector) => {
        return one(selector).getBoundingClientRect().top;
      });
    const sorted = tops
      .toSorted((above, below) => {
        return above - below;
      });
    const [title] = styles('.burni-dialog__title', 'color');
    const [note] = styles(NOTE, 'color');

    expect(new Set(tops).size).toBe(4);
    expect(tops).toEqual(sorted);
    expect(note).not.toBe(title);
  });

  it('puts the way out before the action, both at its end edge', async () => {
    await draw();
    await settle();

    const labels = all(ACTIONS)
      .map((action) => {
        return action.textContent;
      });
    const [cancel, confirm] = all(ACTIONS)
      .map((action) => {
        return action.getBoundingClientRect();
      });
    const { right } = one(ROOT).getBoundingClientRect();

    expect(labels).toEqual(['Cancel', 'Delete them']);
    expect(confirm?.left).toBeGreaterThan(cancel?.right ?? Infinity);
    expect(right - (confirm?.right ?? NaN)).toBeCloseTo(20, 0);
  });

  it('draws the action as the filled one, and in red only when it destroys', async () => {
    await draw();
    await settle();

    const [, primary] = styles(ACTIONS, 'background-image');
    const filled = all(ACTIONS).map(variantOf);

    await draw({ intent: 'destructive' });
    await settle();

    const [, destructive] = styles(ACTIONS, 'background-image');
    const red = all(ACTIONS).map(variantOf);

    expect(primary).not.toBe('none');
    expect(destructive).not.toBe('none');
    expect(destructive).not.toBe(primary);
    expect(filled).toEqual(['subtle', 'primary']);
    expect(red).toEqual(['subtle', 'destructive']);
  });

  it('starts on the way out, not on the action', async () => {
    await draw({ intent: 'destructive' });

    await expect.poll(() => {
      return document.activeElement?.textContent;
    }).toBe('Cancel');
  });

  it('closes on a press outside or Cancel, but not while its answer is in flight', async () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();

    await draw({
      onClose,
      onConfirm,
      busy: true,
    });

    await settle();
    await userEvent.click(one(SCRIM), CORNER);
    await userEvent.keyboard('{Escape}');

    const [, confirm] = all(ACTIONS);

    confirm?.focus();
    await userEvent.keyboard('{Enter}');

    const { length: closedBusy } = onClose.mock.calls;
    const { length: confirmed } = onConfirm.mock.calls;

    await draw({ onClose });
    await settle();
    await userEvent.click(one(SCRIM), CORNER);

    await expect.poll(() => {
      return onClose.mock.calls.length;
    }).toBe(1);

    const [cancel] = all(ACTIONS);

    await userEvent.click(cancel ?? one(ACTIONS));

    expect([closedBusy, confirmed]).toEqual([0, 0]);
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
