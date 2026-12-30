import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Sidebar, type SidebarGroup } from './Sidebar.tsx';

const GROUPS: readonly SidebarGroup[] = [
  {
    value: 'top',
    links: [
      {
        label: 'Home',
        href: '#home',
        icon: 'H',
      },
    ],
  },
  {
    value: 'work',
    heading: 'Work',
    links: [
      {
        label: 'Runs',
        href: '#runs',
        icon: 'R',
        current: true,
      },
      {
        label: 'Files',
        href: '#files',
        icon: 'F',
      },
    ],
  },
];

const link = (name: string): HTMLElement => {
  return screen.getByRole('link', { name });
};

describe('Sidebar', () => {
  it('is a named navigation of real links, a headed list for each group', () => {
    render(<Sidebar groups={GROUPS} label="App" />);

    const app = screen.getByRole('navigation', { name: 'App' });
    const work = screen.getByRole('list', { name: 'Work' });
    const lists = screen.getAllByRole('list');
    const address = link('Files').getAttribute('href');

    expect(app).toBeDefined();
    expect(work.children).toHaveLength(2);
    expect(lists).toHaveLength(2);
    expect(address).toBe('#files');
  });

  it('marks only the page the reader is on', () => {
    render(<Sidebar groups={GROUPS} />);

    const runs = link('Runs').getAttribute('aria-current');
    const files = link('Files').getAttribute('aria-current');

    expect(runs).toBe('page');
    expect(files).toBeNull();
  });

  it('puts a head and a foot around the links', () => {
    render(
      <Sidebar
        groups={GROUPS}
        header="Acme"
        footer="Signed in"
      />,
    );

    const text = screen.getByRole('navigation', { name: 'Main' }).textContent;

    expect(text).toMatch(/^Acme.*Files.*Signed in$/);
  });

  it('keeps every name when collapsed, and shows it in a tooltip on focus', async () => {
    const user = userEvent.setup();

    render(<Sidebar groups={GROUPS} collapsed />);

    const work = screen.getByRole('list', { name: 'Work' });

    expect(work).toBeDefined();

    await user.tab();

    const home = link('Home');
    const tooltip = await screen.findByRole('tooltip');

    expect(document.activeElement).toBe(home);
    expect(tooltip.textContent).toBe('Home');
  });

  it('shows no tooltip while the labels can be read', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Sidebar groups={GROUPS} />);

    await user.tab();

    const open = screen.queryByRole('tooltip');

    expect(open).toBeNull();

    rerender(<Sidebar groups={GROUPS} collapsed />);

    const home = link('Home');

    expect(document.activeElement).toBe(home);
  });

  it('names a link without an icon by its text alone', () => {
    const groups = [
      {
        value: 'bare',
        links: [
          {
            label: 'drafts',
            href: '#drafts',
          },
        ],
      },
    ];

    render(<Sidebar collapsed groups={groups} />);

    const drafts = link('drafts');
    const letter = drafts.querySelector('[aria-hidden="true"]')?.textContent;

    expect(letter).toBe('D');
  });
});
