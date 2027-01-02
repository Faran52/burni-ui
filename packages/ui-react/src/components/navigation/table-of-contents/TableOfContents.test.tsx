import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { TableOfContents, type TableOfContentsItem } from './TableOfContents.tsx';

const ITEMS: readonly TableOfContentsItem[] = [
  {
    value: 'install',
    label: 'Install',
    depth: 2,
  },
  {
    value: 'café menu',
    label: 'Café',
    depth: 3,
  },
  {
    value: 'nowhere',
    label: 'Nowhere',
    depth: 2,
  },
];

const link = (name: string): HTMLElement => {
  return screen.getByRole('link', { name });
};

const heading = (name: string): HTMLElement => {
  return screen.getByRole('heading', { name });
};

const drawPage = (): void => {
  render(
    <>
      <TableOfContents items={ITEMS} />
      <h2 id="install">Installing</h2>
      <h3 id="café menu">The café</h3>
    </>,
  );
};

describe('TableOfContents', () => {
  const scrolled = vi.fn();

  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'scrollIntoView')
      .mockImplementation(scrolled);
  });

  afterEach(() => {
    window.history.replaceState(null, '', window.location.pathname);
    vi.restoreAllMocks();
    scrolled.mockClear();
  });

  it('is a navigation named by its title, of links to the headings', () => {
    render(<TableOfContents items={ITEMS} label="Contents" />);

    const contents = screen.getByRole('navigation', { name: 'Contents' });
    const addresses = screen.getAllByRole('link')
      .map((element) => {
        return element.getAttribute('href');
      });

    expect(contents.textContent).toContain('Contents');

    expect(addresses).toStrictEqual([
      '#install',
      '#caf%C3%A9%20menu',
      '#nowhere',
    ]);
  });

  it('takes focus, the scroll, the address and the mark to the heading pressed', async () => {
    const user = userEvent.setup();

    drawPage();
    await user.click(link('Café'));

    const target = heading('The café');
    const mark = link('Café').getAttribute('aria-current');

    expect(document.activeElement).toBe(target);

    expect(scrolled).toHaveBeenCalledExactlyOnceWith({
      behavior: 'smooth',
      block: 'start',
    });

    expect(window.location.hash).toBe('#caf%C3%A9%20menu');
    expect(mark).toBe('location');
  });

  it('jumps rather than glides when the reader asks for less motion', async () => {
    const user = userEvent.setup();
    const query = window.matchMedia('all');

    vi.spyOn(window, 'matchMedia').mockReturnValue(query);

    drawPage();
    await user.click(link('Install'));

    expect(scrolled).toHaveBeenCalledExactlyOnceWith({
      behavior: 'instant',
      block: 'start',
    });
  });

  it('goes back to a heading already in the address without another step in the history', async () => {
    const user = userEvent.setup();

    drawPage();
    await user.click(link('Install'));

    const steps = window.history.length;

    await user.click(link('Install'));

    expect(scrolled).toHaveBeenCalledTimes(2);
    expect(window.history).toHaveLength(steps);
  });

  it('leaves what already takes focus in the tab order', async () => {
    const user = userEvent.setup();

    render(
      <>
        <TableOfContents items={ITEMS} />
        <h2><button id="install" type="button">Installing</button></h2>
      </>,
    );

    await user.click(link('Install'));

    const target = screen.getByRole('button', { name: 'Installing' });

    expect(document.activeElement).toBe(target);
    expect(target.tabIndex).toBe(0);
  });

  it.each([
    'Meta',
    'Control',
    'Shift',
    'Alt',
  ])('leaves a press with %s to the browser', async (key) => {
    const user = userEvent.setup();

    drawPage();
    await user.keyboard(`{${key}>}`);
    await user.click(link('Install'));
    await user.keyboard(`{/${key}}`);

    expect(scrolled).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(link('Install'));
  });

  it('leaves a link to a heading that is not there to the browser', () => {
    drawPage();

    const allowed = fireEvent.click(link('Nowhere'));
    const mark = link('Nowhere').getAttribute('aria-current');

    expect(allowed).toBe(true);
    expect(scrolled).not.toHaveBeenCalled();
    expect(mark).toBeNull();
  });

  it('leaves the scroll to its own when it moves the focus, out of the tab order', async () => {
    const user = userEvent.setup();

    drawPage();

    const target = heading('The café');
    const focus = vi.spyOn(target, 'focus');

    await user.click(link('Café'));

    const written = target.getAttribute('tabindex');

    expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    expect(written).toBe('-1');
  });

  it('sets each heading in by how far it lies under the highest one', () => {
    render(<TableOfContents items={ITEMS} />);

    const insets = [
      'Install',
      'Café',
      'Nowhere',
    ]
      .map((name) => {
        return link(name).style.getPropertyValue('--x-paddingInlineStart');
      });

    expect(insets).toEqual([
      '12px',
      '24px',
      '12px',
    ]);
  });
});
