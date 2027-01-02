import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vitest';

import { Material, type MaterialTier } from '../../layout/material/Material.tsx';

import {
  Button,
  type ButtonBaseProps,
  type ButtonProps,
  type ButtonVariant,
} from './Button.tsx';

import type { MouseEvent } from 'react';

interface NoAddress extends ButtonBaseProps {
  readonly target: string;
}

interface PlainLink extends NoAddress {
  readonly href: string;
}

interface BusyLink extends PlainLink {
  readonly busy: true;
}

interface SubmitLink extends PlainLink {
  readonly type: 'submit';
}

interface Light {
  readonly variant: ButtonVariant;
  readonly tier: MaterialTier;
  readonly at: readonly [string, string];
}

const lights: readonly Light[] = [
  {
    variant: 'subtle',
    tier: 'chrome',
    at: ['12px', '7px'],
  },
  {
    variant: 'primary',
    tier: 'chrome',
    at: ['12px', '7px'],
  },
  {
    variant: 'destructive',
    tier: 'chrome',
    at: ['12px', '7px'],
  },
  {
    variant: 'ghost',
    tier: 'chrome',
    at: ['', ''],
  },
  {
    variant: 'primary',
    tier: 'flat',
    at: ['', ''],
  },
];

describe('Button', () => {
  it('refuses the press it is already answering', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<Button busy onClick={onClick}>Saving</Button>);
    await user.click(screen.getByRole('button', { name: 'Saving' }));

    expect(onClick).not.toHaveBeenCalled();
  });

  it('says it is unavailable rather than removing itself from the order', () => {
    render(<Button busy onClick={vi.fn()}>Saving</Button>);

    const buttonDisabled = screen.getByRole('button').getAttribute('aria-disabled');

    expect(buttonDisabled).toBe('true');
  });

  it('is a button rather than a submit, unless asked', () => {
    render(<Button onClick={vi.fn()}>Go</Button>);

    const buttonType = screen.getByRole('button').getAttribute('type');

    expect(buttonType).toBe('button');
  });

  it('lets a machine put its own handler on the control', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const control = { onClick };

    render(<Button control={control}>Open</Button>);
    await user.click(screen.getByRole('button', { name: 'Open' }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('shows a spinner while busy, and says so, without losing its label', () => {
    const { container, rerender } = render(<Button busy>Archive</Button>);
    const button = screen.getByRole('button', { name: 'Archive' });

    const spinnerElement = container.querySelector('.burni-spinner');

    expect(spinnerElement).not.toBeNull();

    const buttonBusy = button.getAttribute('aria-busy');

    expect(buttonBusy).toBe('true');

    const buttonDisabled = button.getAttribute('aria-disabled');

    expect(buttonDisabled).toBe('true');

    rerender(<Button>Archive</Button>);

    const busySpinner = container.querySelector('.burni-spinner');

    // It stays to fade out.
    expect(busySpinner).not.toBeNull();
  });

  it('stands the spinner over the label at any size, so the width holds', () => {
    const { container, rerender } = render(<Button busy size="sm">Archive</Button>);

    // The label is still there holding the width, it is only not drawn.
    const archiveButton = screen.getByRole('button', { name: 'Archive' });

    expect(archiveButton).not.toBeNull();

    const labelElement = container.querySelector('.burni-button__label');

    expect(labelElement).not.toBeNull();

    rerender(<Button busy size="md">Archive</Button>);

    const busyLabel = container.querySelector('.burni-button__label');

    expect(busyLabel).not.toBeNull();

    rerender(<Button size="md">Archive</Button>);

    const lastLabelElement = container.querySelector('.burni-button__label');

    expect(lastLabelElement).toBe(labelElement);
  });

  it('has no spinner until it is busy', () => {
    const { container } = render(<Button>Archive</Button>);

    const spinner = container.querySelector('.burni-spinner');

    expect(spinner).toBeNull();
  });

  it('names its intent only where it has one', () => {
    const { rerender } = render(<Button variant="ghost">Remove</Button>);
    const button = screen.getByRole('button');
    const plain = button.hasAttribute('data-intent');

    expect(plain).toBe(false);

    rerender(<Button variant="ghost" intent="destructive">Remove</Button>);

    const intent = button.getAttribute('data-intent');

    expect(intent).toBe('destructive');
  });

  it('takes the focus of a press in a browser that gives it none', () => {
    render(<Button>Archive</Button>);

    const button = screen.getByRole('button');

    fireEvent.click(button, { detail: 1 });

    expect(document.activeElement).toBe(button);
  });

  it.each(lights)('follows the pointer with its light at $at where $variant on $tier', ({
    variant,
    tier,
    at,
  }) => {
    render(
      <Material tier={tier}>
        <Button variant={variant}>Save</Button>
      </Material>,
    );

    const button = screen.getByRole('button');
    const box = new DOMRect(10, 20, 80, 30);

    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue(box);
    fireEvent.pointerMove(button, { clientX: 22, clientY: 27 });

    const light = ['--burni-x', '--burni-y']
      .map((name) => {
        return button.style.getPropertyValue(name);
      });

    expect(light).toEqual(at);
  });
});

describe('Button with an address', () => {
  it('is a link and not a button, with where and how it opens', () => {
    render(
      <Button
        href="/docs"
        target="_blank"
        rel="noreferrer"
      >
        Docs
      </Button>,
    );

    const link = screen.getByRole('link', { name: 'Docs' });
    const button = screen.queryByRole('button');
    const given = [
      'href',
      'target',
      'rel',
      'type',
      'aria-disabled',
      'aria-busy',
    ]
      .map((name) => {
        return link.getAttribute(name);
      });

    expect(button).toBeNull();

    expect(given).toEqual([
      '/docs',
      '_blank',
      'noreferrer',
      null,
      null,
      null,
    ]);
  });

  it('lets a router take the navigation over', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const navigate = vi.fn();

    const control = {
      onClick: (event: MouseEvent<HTMLAnchorElement>): void => {
        event.preventDefault();
        navigate(event.currentTarget.pathname);
      },
    };

    render(
      <Button
        href="/docs"
        control={control}
        onClick={onClick}
      >
        Docs
      </Button>,
    );

    await user.click(screen.getByRole('link', { name: 'Docs' }));

    expect(navigate).toHaveBeenCalledExactlyOnceWith('/docs');
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('cannot be busy, submit a form or be without an address', () => {
    expectTypeOf<BusyLink>().not.toExtend<ButtonProps>();

    expectTypeOf<SubmitLink>().not.toExtend<ButtonProps>();

    expectTypeOf<NoAddress>().not.toExtend<ButtonProps>();

    expectTypeOf<PlainLink>().toExtend<ButtonProps>();
  });
});
