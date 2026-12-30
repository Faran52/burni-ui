import {
  Dialog,
  Drawer,
  ToastProvider,
} from '@burni-ui/react';
import { act, type ComponentType } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import {
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from 'vitest';
import { cdp, page as screen } from 'vitest/browser';

import type {} from '@vitest/browser-playwright';

const files = import.meta.glob<Readonly<Record<string, ComponentType>>>('./demos/*.tsx', { eager: true });

const demos = Object.entries(files)
  .flatMap(([path, module]) => {
    return Object.entries(module)
      .map(([name, Demo]) => {
        const demo = {
          title: `${path.slice('./demos/'.length, -'.tsx'.length)} ${name}`,
          Demo,
        };

        return demo;
      });
  });

// One in six took the focus even when the layer came too late for the machine.
const ROUNDS = [
  1,
  2,
  3,
  4,
];

describe('a page drawn on a server', () => {
  it.each(demos)('is taken over as it stands, $title', async ({ Demo }) => {
    const errors: string[] = [];
    const host = document.createElement('div');
    const page = <ToastProvider><Demo /></ToastProvider>;

    host.innerHTML = renderToString(page);
    document.body.append(host);

    const root = await act(() => {
      return hydrateRoot(host, page, {
        onRecoverableError: (error) => {
          errors.push(String(error));
        },
      });
    });

    act(() => {
      root.unmount();
    });

    host.remove();

    expect(errors).toEqual([]);
  });

  it.each([
    ['dialog', Dialog],
    ['drawer', Drawer],
  ] as const)('opens a %s that was open on the server, and gives it the focus, on a slow machine', async (_, Layer) => {
    await cdp().send('Emulation.setCPUThrottlingRate', { rate: 8 });

    onTestFinished(async () => {
      await cdp().send('Emulation.setCPUThrottlingRate', { rate: 1 });
    });

    const page = (
      <Layer
        open
        onClose={vi.fn()}
        title="Rename"
      >
        Body
      </Layer>
    );

    const sent = renderToString(page);

    for (const round of ROUNDS) {
      const host = document.createElement('div');

      document.body.append(host);

      const root = hydrateRoot(host, page);

      await expect.poll(() => {
        const layer = screen.getByRole('dialog', { name: 'Rename' }).query();

        return layer?.contains(document.activeElement);
      }, {
        message: `round ${String(round)}`,
        timeout: 5000,
      }).toBe(true);

      root.unmount();
      host.remove();
    }

    expect(sent).toBe('');
  });
});
