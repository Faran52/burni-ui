import { Dialog, ToastProvider } from '@burni-ui/react';
import { act, type ComponentType } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page as screen } from 'vitest/browser';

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

  it('opens a dialog that was open on the server, and gives it the focus', async () => {
    const host = document.createElement('div');
    const page = (
      <Dialog
        open
        onClose={vi.fn()}
        title="Rename"
      >
        Body
      </Dialog>
    );

    host.innerHTML = renderToString(page);

    const sent = host.innerHTML;

    document.body.append(host);

    const root = hydrateRoot(host, page);

    await expect.poll(() => {
      const dialog = screen.getByRole('dialog', { name: 'Rename' }).query();

      return dialog?.contains(document.activeElement);
    }).toBe(true);

    root.unmount();
    host.remove();

    expect(sent).toBe('');
  });
});
