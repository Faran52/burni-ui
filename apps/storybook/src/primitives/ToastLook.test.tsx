import {
  type ToastApi,
  ToastProvider,
  type ToastProviderProps,
  type ToastRequest,
  useToast,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

import type { FC } from 'react';

interface PusherProps {
  readonly act: (toast: ToastApi) => void;
}

const stage = createStage();

const TOAST = '.burni-toast';
const TEXT = '.burni-toast__text';
const LONG = 60_000;
const TONES = [
  'info',
  'success',
  'warn',
  'error',
] as const;

const Pusher: FC<PusherProps> = ({ act }) => {
  const toast = useToast();

  return (
    <button
      type="button"
      onClick={() => {
        act(toast);
      }}
    >
      Act
    </button>
  );
};

const press = async (
  act: PusherProps['act'],
  props: Partial<ToastProviderProps> = {},
): Promise<void> => {
  await stage.draw(<ToastProvider {...props}><Pusher act={act} /></ToastProvider>);
  // By keyboard, since a browser rings nothing it moves focus to after a click.
  one('button').focus();
  await userEvent.keyboard('{Enter}');
};

const pushAll = (texts: readonly string[], request: Partial<ToastRequest> = {}) => {
  return (toast: ToastApi): void => {
    texts
      .forEach((text) => {
        toast.push({
          duration: LONG,
          ...request,
          text,
        });
      });
  };
};

const shown = (): string => {
  return all(`${TOAST} ${TEXT}`)
    .map((text) => {
      return text.textContent;
    })
    .join(' ');
};

describe('Toast', () => {
  it('gives each tone a surface and an icon of its own', async () => {
    await press((toast) => {
      TONES
        .forEach((tone) => {
          toast.push({
            tone,
            text: tone,
            duration: LONG,
          });
        });
    });

    await expect.poll(shown).toBe('error warn success info');

    const surfaces = new Set(styles(TOAST, 'background-color'));
    const icons = new Set(styles('.burni-toast__icon', 'color'));

    expect(surfaces.size).toBe(TONES.length);
    expect(icons.size).toBe(TONES.length);
  });

  it('lets the oldest go once it is full, a burst at once included', async () => {
    await press(pushAll([
      'a',
      'b',
      'c',
    ]), { max: 2 });

    await expect.poll(shown).toBe('c b');

    await press(pushAll(['d']), { max: 2 });
    await expect.poll(shown).toBe('d c');
  });

  it('keeps what it shows when it is given more room', async () => {
    await press(pushAll(['a']), { max: 1 });
    await expect.poll(shown).toBe('a');

    await press(pushAll(['b']), { max: 2 });
    await expect.poll(shown).toBe('b a');
  });

  it('never shows what was dismissed as soon as it was pushed', async () => {
    await press((toast) => {
      pushAll(['a'])(toast);
      toast.dismiss();
      pushAll(['b'])(toast);
    });

    await expect.poll(shown).toBe('b');
  });

  it('stays for as long as the pointer is on it', async () => {
    await press(pushAll(['a'], { duration: 1500 }));

    await expect.poll(() => {
      return all(TOAST).length;
    }).toBe(1);

    await userEvent.hover(one(TOAST));

    await expect.poll(() => {
      return one(TOAST).hasAttribute('data-paused');
    }).toBe(true);

    await userEvent.unhover(one(TOAST));
    await expect.poll(shown, { timeout: 8000 }).toBe('');
  });

  it('rings the stack its shortcut reaches, and a toast, as the rest of the kit does', async () => {
    await press(pushAll(['a']));
    await expect.poll(shown).toBe('a');

    await userEvent.keyboard('{Alt>}{KeyT}{/Alt}');

    await expect.poll(() => {
      return styles('.burni-toast-stack', 'outline').join('');
    }).toContain('2px solid');

    await userEvent.tab();

    const [ring] = styles(TOAST, 'outline');

    expect(document.activeElement).toBe(one(TOAST));
    expect(ring).toContain('2px solid');
  });

  it('breaks a word too long for it, clear of its close button', async () => {
    const word = 'w'.repeat(200);

    await press(pushAll([word], { detail: word }));
    await expect.poll(shown).toBe(word);

    const edge = one('.burni-toast__close').getBoundingClientRect().left;

    expect(one(TEXT).getBoundingClientRect().right).toBeLessThanOrEqual(edge);
    expect(one('.burni-toast__detail').getBoundingClientRect().right).toBeLessThanOrEqual(edge);
  });
});
