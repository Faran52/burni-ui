import {
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { NavigationMenu, type NavigationMenuItem } from './NavigationMenu.tsx';

const ITEMS: readonly NavigationMenuItem[] = [
  {
    value: 'product',
    label: 'Product',
    links: [
      {
        label: 'Runs',
        href: '#runs',
        detail: 'What each one changed',
      },
      {
        label: 'Usage',
        href: '#usage',
      },
    ],
  },
  {
    value: 'docs',
    label: 'Docs',
    links: [
      {
        label: 'Guide',
        href: '#guide',
        current: true,
      },
    ],
  },
  {
    value: 'pricing',
    label: 'Pricing',
    href: '#pricing',
  },
];

const trigger = (name: string): HTMLElement => {
  return screen.getByRole('button', { name });
};

const link = (name: string | RegExp): HTMLElement => {
  return screen.getByRole('link', { name });
};

describe('NavigationMenu', () => {
  it('is a named navigation of plain links and triggers, with every panel closed', () => {
    render(<NavigationMenu items={ITEMS} label="Site" />);

    const site = screen.getByRole('navigation', { name: 'Site' });
    const address = link('Pricing').getAttribute('href');
    const links = screen.getAllByRole('link');
    const expanded = trigger('Product').getAttribute('aria-expanded');

    expect(site).toBeDefined();
    expect(address).toBe('#pricing');
    expect(links).toHaveLength(1);
    expect(expanded).toBe('false');
  });

  it('shows one panel at a time, named by its trigger, and says which', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <NavigationMenu
        items={ITEMS}
        disableHoverTrigger
        onValueChange={onValueChange}
      />,
    );

    await user.click(trigger('Product'));

    const productPanel = screen.getByRole('list', { name: 'Product' });
    const runs = link(/^Runs/).textContent;

    expect(productPanel).toBeDefined();
    expect(runs).toContain('What each one changed');

    await user.click(trigger('Docs'));

    const docsPanel = screen.getByRole('list', { name: 'Docs' });
    const closedPanel = screen.queryByRole('list', { name: 'Product' });

    expect(docsPanel).toBeDefined();
    expect(closedPanel).toBeNull();

    await user.click(trigger('Docs'));

    await waitFor(() => {
      const gone = screen.queryByRole('list', { name: 'Docs' });

      expect(gone).toBeNull();
    });

    expect(onValueChange.mock.calls).toEqual([
      ['product'],
      ['docs'],
      [''],
    ]);
  });

  it('works without anybody listening', async () => {
    const user = userEvent.setup();

    render(<NavigationMenu items={ITEMS} disableHoverTrigger />);

    await user.click(trigger('Product'));

    const expanded = trigger('Product').getAttribute('aria-expanded');

    expect(expanded).toBe('true');
  });

  it('stays closed when its owner refuses', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <NavigationMenu
        items={ITEMS}
        value=""
        disableHoverTrigger
        onValueChange={onValueChange}
      />,
    );

    await user.click(trigger('Product'));

    const expanded = trigger('Product').getAttribute('aria-expanded');
    const panel = screen.queryByRole('list', { name: 'Product' });

    expect(onValueChange).toHaveBeenCalledWith('product');
    expect(expanded).toBe('false');
    expect(panel).toBeNull();
  });

  it('marks the page the reader is on, in a panel or out of it', () => {
    const items: readonly NavigationMenuItem[] = [
      ...ITEMS,
      {
        value: 'blog',
        label: 'Blog',
        href: '#blog',
        current: true,
      },
    ];

    render(<NavigationMenu items={items} defaultValue="docs" />);

    const guide = link('Guide').getAttribute('aria-current');
    const blog = link('Blog').getAttribute('aria-current');
    const pricing = link('Pricing').getAttribute('aria-current');

    expect(guide).toBe('page');
    expect(blog).toBe('page');
    expect(pricing).toBeNull();
  });

  it('goes into the panel and through it by arrow, and Escape comes back out', async () => {
    const user = userEvent.setup();

    render(<NavigationMenu items={ITEMS} disableHoverTrigger />);

    await user.tab();
    await user.keyboard('{Enter}{ArrowDown}');

    await waitFor(() => {
      const runs = link(/^Runs/);

      expect(document.activeElement).toBe(runs);
    });

    await user.keyboard('{ArrowDown}');

    const usage = link('Usage');

    expect(document.activeElement).toBe(usage);

    await user.keyboard('{Escape}');

    const expanded = trigger('Product').getAttribute('aria-expanded');
    const product = trigger('Product');

    expect(expanded).toBe('false');
    expect(document.activeElement).toBe(product);
  });

  it('closes on a chosen link and gives focus back to the trigger', async () => {
    const user = userEvent.setup();

    render(<NavigationMenu items={ITEMS} disableHoverTrigger />);

    await user.click(trigger('Product'));
    await user.click(link('Usage'));

    const expanded = trigger('Product').getAttribute('aria-expanded');
    const product = trigger('Product');

    expect(expanded).toBe('false');
    expect(document.activeElement).toBe(product);
  });

  it('stays open on a link opened in a new tab', async () => {
    const user = userEvent.setup();

    render(<NavigationMenu items={ITEMS} disableHoverTrigger />);

    await user.click(trigger('Product'));
    await user.keyboard('{Meta>}');
    await user.click(link('Usage'));
    await user.keyboard('{/Meta}');

    const expanded = trigger('Product').getAttribute('aria-expanded');
    const usage = link('Usage');

    expect(expanded).toBe('true');
    expect(document.activeElement).toBe(usage);
  });

  it('gives the focus back when its owner closes the panel it is in', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<NavigationMenu items={ITEMS} value="product" />);

    link(/^Runs/).focus();

    const inside = document.activeElement?.textContent;

    rerender(<NavigationMenu items={ITEMS} value="" />);
    await user.keyboard('{Shift}');

    const product = trigger('Product');

    expect(inside).toContain('Runs');
    expect(document.activeElement).toBe(product);
  });
});
