import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type FC, useState } from 'react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Material } from '../../layout/material/Material.tsx';
import { Popover } from '../popover/Popover.tsx';

import { Drawer } from './Drawer.tsx';

interface OwnerProps {
  readonly onClose: () => void;
}

const Owner: FC<OwnerProps> = ({ onClose }) => {
  const [open, setOpen] = useState(true);

  return (
    <Drawer
      open={open}
      title="Run settings"
      onClose={() => {
        onClose();
        setOpen(false);
      }}
    >
      Body
    </Drawer>
  );
};

const frames = async (): Promise<void> => {
  await act(async () => {
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  });
};

const at = (clientX: number): PointerEventInit => {
  const point = {
    button: 0,
    buttons: 1,
    clientX,
    clientY: 50,
    isPrimary: true,
    pointerId: 1,
    pointerType: 'mouse',
  };

  return point;
};

const pull = async (element: Element, path: readonly number[]): Promise<void> => {
  const [start = 0, ...stops] = path;

  fireEvent.pointerDown(element, at(start));

  for (const stop of stops) {
    fireEvent.pointerMove(element, at(stop));
  }

  await frames();
};

const offset = (panel: HTMLElement): string => {
  return panel.style.getPropertyValue('--drawer-translate-x');
};

describe('Drawer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('is a dialog named by its title and described by its note, even when the title is for a reader only', () => {
    render(
      <Drawer
        open
        onClose={vi.fn()}
        title="Run settings"
        hideTitle
        note="Applies to every run"
      >
        Body
      </Drawer>,
    );

    const drawer = screen.getByRole('dialog', {
      name: 'Run settings',
      description: 'Applies to every run',
    });

    const modal = drawer.getAttribute('aria-modal');

    expect(modal).toBe('true');
  });

  it('draws nothing a reader can find while closed', () => {
    render(
      <Drawer
        open={false}
        onClose={vi.fn()}
        title="Run settings"
      >
        Body
      </Drawer>,
    );

    const drawer = screen.queryByRole('dialog');

    expect(drawer).toBeNull();
  });

  it('asks its owner to close on Escape and on its close button, once each', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Drawer
        open
        onClose={onClose}
        title="Run settings"
        closeLabel="Close settings"
      >
        Body
      </Drawer>,
    );

    await user.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledOnce();

    await user.click(screen.getByRole('button', { name: 'Close settings' }));

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('says it closed once, and not again when it has left the screen', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(<Owner onClose={onClose} />);

    const drawer = screen.getByRole('dialog');

    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(drawer
        .closest('.burni-drawer__positioner')
        ?.hasAttribute('hidden')).toBe(true);
    });

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('stays open when its owner does not close it', async () => {
    const user = userEvent.setup();

    render(
      <Drawer
        open
        onClose={vi.fn()}
        title="Run settings"
      >
        Body
      </Drawer>,
    );

    await user.keyboard('{Escape}');

    const drawer = screen.getByRole('dialog', { name: 'Run settings' });

    expect(drawer).not.toBeNull();
  });

  it('offers no way out when it must be answered', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Drawer
        open
        onClose={onClose}
        title="Import"
        dismissable={false}
        footer={<button type="button">Stop</button>}
      >
        Body
      </Drawer>,
    );

    await user.keyboard('{Escape}');

    const [only, ...others] = screen.getAllByRole('button');

    expect(onClose).not.toHaveBeenCalled();
    expect(only?.textContent).toBe('Stop');
    expect(others).toHaveLength(0);
  });

  it('hands focus to the element its caller chose', async () => {
    render(
      <Drawer
        open
        id="runs"
        onClose={vi.fn()}
        title="Rename"
        initialFocusEl={() => {
          return screen.getByRole('textbox', { name: 'Name' });
        }}
      >
        <input aria-label="Name" />
      </Drawer>,
    );

    const field = screen.getByRole('textbox', { name: 'Name' });

    await waitFor(() => {
      expect(document.activeElement).toBe(field);
    });
  });

  it('keeps a popup opened inside it within its content', async () => {
    const user = userEvent.setup();

    render(
      <Material tier="flat">
        <Drawer
          open
          onClose={vi.fn()}
          title="Run settings"
          side="bottom"
        >
          <Popover trigger="Filters" title="Filter runs">
            Body
          </Popover>
        </Drawer>
      </Material>,
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));

    const panel = await screen.findByRole('dialog', { name: 'Filter runs' });

    const isInside = screen.getByRole('dialog', { name: 'Run settings' }).contains(panel);

    expect(isInside).toBe(true);
  });

  it('takes its whole layer off the screen once closed', () => {
    render(
      <Drawer
        open={false}
        title="Run settings"
        onClose={vi.fn()}
      >
        Body
      </Drawer>,
    );

    const layer = document.querySelector('.burni-drawer__positioner');

    expect(layer?.hasAttribute('hidden')).toBe(true);
  });

  it('goes back to its place when it is swiped away and its owner keeps it open', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 400, 400));

    const onClose = vi.fn();

    render(
      <Drawer
        open
        title="Run settings"
        onClose={onClose}
      >
        Body
      </Drawer>,
    );

    const panel = await screen.findByRole('dialog');
    const head = document.querySelector('.burni-drawer__head') ?? document.body;

    await frames();

    await pull(head, [
      100,
      200,
      520,
    ]);

    const pulled = offset(panel);

    fireEvent.pointerUp(document, at(520));
    await frames();

    const back = offset(panel);

    expect(pulled).toBe('420px');
    expect(onClose).toHaveBeenCalledOnce();
    expect(back).toBe('0px');
  });

  it('is pulled by its head, and not by what it holds', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 400, 400));

    render(
      <Drawer
        open
        title="Run settings"
        onClose={vi.fn()}
      >
        Body
      </Drawer>,
    );

    const panel = await screen.findByRole('dialog');

    await frames();

    await pull(screen.getByText('Body'), [
      100,
      200,
      380,
    ]);

    const pulled = offset(panel);

    expect(pulled).toBe('0px');
  });
});
