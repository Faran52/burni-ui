import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vitest';

import {
  Button,
  type ButtonBaseProps,
  type ButtonProps,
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
