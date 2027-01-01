import {
  AlertDialog,
  Dialog,
  Drawer,
  FloatingPanel,
} from '@burni-ui/react';
import {
  type FC,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
  afterEach,
  beforeEach,
  expect,
  it,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

interface OwnerProps {
  readonly open: boolean;
  readonly hide: () => void;
}

const Confirm: FC<OwnerProps> = ({ open, hide }) => {
  return (
    <AlertDialog
      open={open}
      onClose={hide}
      onConfirm={hide}
      title="Layer"
      description="Everyone sees it."
      confirmLabel="Inner"
    />
  );
};

const Window: FC<OwnerProps> = ({ open, hide }) => {
  return (
    <Dialog
      open={open}
      onClose={hide}
      title="Layer"
    >
      <button type="button">Inner</button>
    </Dialog>
  );
};

const Sheet: FC<OwnerProps> = ({ open, hide }) => {
  return (
    <Drawer
      open={open}
      onClose={hide}
      title="Layer"
    >
      <button type="button">Inner</button>
    </Drawer>
  );
};

const Field: FC = () => {
  const fieldRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    fieldRef.current?.focus();
  }, []);

  return <input ref={fieldRef} aria-label="Inner" />;
};

const WindowField: FC<OwnerProps> = ({ open, hide }) => {
  return open && (
    <Dialog
      open
      onClose={hide}
      title="Layer"
    >
      <Field />
    </Dialog>
  );
};

const SheetField: FC<OwnerProps> = ({ open, hide }) => {
  return open && (
    <Drawer
      open
      onClose={hide}
      title="Layer"
    >
      <Field />
    </Drawer>
  );
};

const PanelField: FC<OwnerProps> = ({ open, hide }) => {
  return open && (
    <FloatingPanel
      open
      closeOnEscape
      onClose={hide}
      title="Layer"
    >
      <Field />
    </FloatingPanel>
  );
};

let host: HTMLElement;
let root: Root;

const show = async (Layer: FC<OwnerProps>): Promise<HTMLElement> => {
  const Owner: FC = () => {
    const [open, setOpen] = useState(false);

    return (
      <>
        <button
          type="button"
          onClick={() => {
            setOpen(true);
          }}
        >
          Opener
        </button>
        <Layer
          open={open}
          hide={() => {
            setOpen(false);
          }}
        />
      </>
    );
  };

  root.render(<Owner />);

  const opener = page.getByRole('button', { name: 'Opener' });

  await expect.element(opener).toBeVisible();

  const element = opener.element();

  if (!(element instanceof HTMLElement)) {
    throw new TypeError('The opener is not an element.');
  }

  element.focus();

  return element;
};

// The first moment anything in the layer can take the focus, which is before the trap is set.
const focusAtOnce = async (): Promise<void> => {
  return new Promise((resolve) => {
    const observer = new MutationObserver(() => {
      const inner = [...document.querySelectorAll('button')]
        .find((button) => {
          return button.textContent === 'Inner';
        });

      inner?.focus();

      if (inner !== undefined && document.activeElement === inner) {
        observer.disconnect();
        resolve();
      }
    });

    observer.observe(document.body, {
      attributes: true,
      childList: true,
      subtree: true,
    });
  });
};

beforeEach(() => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});

afterEach(() => {
  root.unmount();
  host.remove();
});

it.each([
  ['an alert dialog', Confirm],
  ['a dialog', Window],
  ['a drawer', Sheet],
])('%s gives the focus back though its button took it before the trap', async (_, Layer) => {
  const opener = await show(Layer);
  const taken = focusAtOnce();

  await userEvent.keyboard('{Enter}');
  await taken;
  await userEvent.keyboard('{Escape}');

  await expect.poll(() => {
    return document.activeElement;
  }).toBe(opener);
});

it.each([
  ['a dialog', WindowField],
  ['a drawer', SheetField],
  ['a floating panel', PanelField],
])('%s gives the focus back though a field in it took it as it came', async (_, Layer) => {
  const opener = await show(Layer);

  await userEvent.keyboard('{Enter}');

  await expect.poll(() => {
    return document.activeElement?.closest('[role="dialog"]');
  }).toBeTruthy();

  await userEvent.keyboard('{Escape}');

  await expect.poll(() => {
    return document.activeElement;
  }).toBe(opener);
});
