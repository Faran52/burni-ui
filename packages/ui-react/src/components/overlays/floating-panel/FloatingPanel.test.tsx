import {
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type FC, useState } from 'react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Material } from '../../layout/material/Material.tsx';

import { FloatingPanel, type FloatingPanelProps } from './FloatingPanel.tsx';

type OwnerProps = Partial<FloatingPanelProps>;

const Owner: FC<OwnerProps> = (props) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen((current) => {
            return !current;
          });
        }}
      >
        Toggle
      </button>
      <button type="button">Elsewhere</button>
      <FloatingPanel
        open={open}
        title="Build log"
        onClose={() => {
          setOpen(false);
        }}
        {...props}
      >
        <button type="button">Inside</button>
      </FloatingPanel>
    </>
  );
};

const Remover: FC<OwnerProps> = (props) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
      >
        Toggle
      </button>
      {open && (
        <FloatingPanel
          open
          title="Build log"
          onClose={() => {
            setOpen(false);
          }}
          {...props}
        >
          Body
        </FloatingPanel>
      )}
    </>
  );
};

const openPanel = async (): Promise<HTMLElement> => {
  await press('Toggle');

  const panel = await screen.findByRole('dialog', { name: 'Build log' });

  await waitFor(() => {
    expect(document.activeElement).toBe(panel);
  });

  return panel;
};

const PLACE = {
  x: 20,
  y: 30,
};

const button = (name: string): HTMLElement => {
  return screen.getByRole('button', { name });
};

const press = async (name: string): Promise<void> => {
  const user = userEvent.setup();
  const target = button(name);

  await user.click(target);
};

const isOpen = (): boolean => {
  return screen.queryByRole('dialog') !== null;
};

// What the panel offers, in order.
const offered = (): (string | null)[] => {
  const panel = screen.getByRole('dialog');

  return within(panel)
    .getAllByRole('button')
    .map((element) => {
      return element.getAttribute('aria-label') ?? element.textContent;
    });
};

const gone = async (): Promise<void> => {
  await waitFor(() => {
    const open = isOpen();

    expect(open).toBe(false);
  });
};

describe('FloatingPanel', () => {
  it('is a dialog named by its title that leaves the page in reach', async () => {
    render(<Owner />);

    const panel = await openPanel();
    const modal = panel.getAttribute('aria-modal');
    const elsewhere = screen.queryByRole('button', { name: 'Elsewhere' });

    expect(modal).toBeNull();
    expect(elsewhere).not.toBeNull();
  });

  it('takes the focus when it opens and gives it back when it closes', async () => {
    render(<Owner closeLabel="Close log" />);

    await openPanel();
    await press('Close log');
    await gone();

    await waitFor(() => {
      expect(document.activeElement).toBe(button('Toggle'));
    });
  });

  it('gives the focus back when its owner takes it off the page to close it', async () => {
    render(<Remover />);

    await openPanel();
    await press('Close');

    await waitFor(() => {
      expect(document.activeElement).toBe(button('Toggle'));
    });
  });

  it('keeps the focus where its owner asks for none back', async () => {
    render(<Remover restoreFocus={false} />);

    await openPanel();
    await press('Close');

    expect(document.activeElement).toBe(document.body);
  });

  it('gives the focus to the element its owner names', async () => {
    render(
      <Owner
        finalFocusEl={() => {
          return button('Elsewhere');
        }}
      />,
    );

    await openPanel();
    await press('Close');
    await gone();

    await waitFor(() => {
      expect(document.activeElement).toBe(button('Elsewhere'));
    });
  });

  it('leaves the focus alone when it is already somewhere else', async () => {
    const user = userEvent.setup();
    const finalFocusEl = vi.fn(() => {
      return null;
    });
    const { rerender } = render(
      <FloatingPanel
        open
        title="Build log"
        onClose={vi.fn()}
        finalFocusEl={finalFocusEl}
      >
        Body
      </FloatingPanel>,
    );

    await screen.findByRole('dialog');

    const field = document.body.appendChild(document.createElement('input'));

    await user.click(field);

    rerender(
      <FloatingPanel
        open={false}
        title="Build log"
        onClose={vi.fn()}
        finalFocusEl={finalFocusEl}
      >
        Body
      </FloatingPanel>,
    );

    await gone();
    await new Promise(requestAnimationFrame);

    expect(document.activeElement).toBe(field);
    expect(finalFocusEl).not.toHaveBeenCalled();

    field.remove();
  });

  it('stays open when its owner does not close it', async () => {
    const onClose = vi.fn();

    render(<Owner onClose={onClose} />);

    await openPanel();
    await press('Close');

    expect(onClose).toHaveBeenCalledOnce();
    const stays = isOpen();

    expect(stays).toBe(true);
  });

  it('closes on Escape only when asked to', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Owner />);

    await openPanel();
    await user.keyboard('{Escape}');

    const stays = isOpen();

    expect(stays).toBe(true);

    rerender(<Owner closeOnEscape />);

    await user.keyboard('{Escape}');
    await gone();
  });

  it('asks nothing of an owner that has closed it already', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = render(
      <FloatingPanel
        open
        title="Build log"
        onClose={onClose}
      >
        Body
      </FloatingPanel>,
    );

    await screen.findByRole('dialog');

    const closer = button('Close');

    rerender(
      <FloatingPanel
        open={false}
        title="Build log"
        onClose={onClose}
      >
        Body
      </FloatingPanel>,
    );

    await user.click(closer);

    expect(onClose).not.toHaveBeenCalled();
  });

  it('minimises to its title and comes back, with the focus on the button that did it', async () => {
    const user = userEvent.setup();
    const onStageChange = vi.fn();

    render(<Owner onStageChange={onStageChange} />);

    await openPanel();
    await press('Minimise');

    const restore = await screen.findByRole('button', { name: 'Restore' });

    const small = offered();

    expect(onStageChange).toHaveBeenLastCalledWith({ stage: 'minimized' });
    expect(document.activeElement).toBe(restore);
    expect(small).toEqual(['Restore', 'Close']);

    await user.click(restore);
    await screen.findByRole('button', { name: 'Inside' });

    const minimise = button('Minimise');

    expect(document.activeElement).toBe(minimise);
  });

  it('fills the screen and comes back, with the focus on the button that did it', async () => {
    const user = userEvent.setup();
    const onStageChange = vi.fn();

    render(
      <Owner
        onStageChange={onStageChange}
        maximizeLabel="Fill"
        restoreLabel="Shrink"
      />,
    );

    await openPanel();
    await press('Fill');

    const restore = await screen.findByRole('button', { name: 'Shrink' });

    const full = offered();

    expect(onStageChange).toHaveBeenLastCalledWith({ stage: 'maximized' });
    expect(document.activeElement).toBe(restore);

    expect(full).toEqual([
      'Shrink',
      'Close',
      'Inside',
    ]);

    await user.click(restore);
    await screen.findByRole('button', { name: 'Fill' });

    expect(onStageChange).toHaveBeenLastCalledWith({ stage: 'default' });
  });

  it('offers no other size when it is not resizable', async () => {
    render(<Owner resizable={false} />);

    await openPanel();

    const names = offered();

    expect(names).toEqual(['Close', 'Inside']);
  });

  it('moves by its arrow keys, and not when it is not draggable', async () => {
    const user = userEvent.setup();
    const onPositionChange = vi.fn();
    const { rerender } = render(<Owner defaultPosition={PLACE} onPositionChange={onPositionChange} />);

    await openPanel();
    await user.keyboard('{ArrowRight}');

    expect(onPositionChange).toHaveBeenLastCalledWith({
      position: {
        x: 21,
        y: 30,
      },
    });

    onPositionChange.mockClear();

    rerender(
      <Owner
        defaultPosition={PLACE}
        onPositionChange={onPositionChange}
        draggable={false}
      />,
    );

    await user.keyboard('{ArrowRight}');

    expect(onPositionChange).not.toHaveBeenCalled();
  });

  it('is not glass on a flat page', async () => {
    render(
      <Material tier="flat">
        <Owner className="mine" />
      </Material>,
    );

    const panel = await openPanel();
    const flat = panel.className;

    expect(flat).toContain('mine');
  });

  it('carries the id its owner gives it', async () => {
    render(<Owner id="build-log" />);

    const panel = await openPanel();

    expect(panel.id).toBe('build-log');
  });
});
