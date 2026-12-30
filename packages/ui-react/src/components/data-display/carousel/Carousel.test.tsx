import {
  act,
  render,
  screen,
  within,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Carousel } from './Carousel.tsx';

const slides = [
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
]
  .map((name) => {
    const slide = {
      value: name,
      content: <a href={`#${name}`}>{name}</a>,
    };

    return slide;
  });

const some = slides.slice(0, 2);

const reachable = (): (string | null)[] => {
  return screen.getAllByRole('group')
    .filter((group) => {
      return group.getAttribute('aria-roledescription') === 'slide' && group.closest('[inert]') === null;
    })
    .map((slide) => {
      return slide.getAttribute('aria-label');
    });
};

const pageNames = (): (string | null)[] => {
  return screen.getAllByRole('button', { name: /^Go to page/ })
    .map((dot) => {
      return dot.getAttribute('aria-label');
    });
};

const prefersStill = (): ((matches: boolean) => void) => {
  const query = Object.assign(new EventTarget(), {
    media: '',
    matches: true,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
  });

  vi.spyOn(window, 'matchMedia')
    .mockReturnValue(query);

  return (matches) => {
    query.matches = matches;
    query.dispatchEvent(new Event('change'));
  };
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Carousel', () => {
  it('is a named region whose slides say their place', () => {
    render(<Carousel label="Releases" items={slides} />);

    const region = screen.getByRole('region', { name: 'Releases' });
    const description = region.getAttribute('aria-roledescription');
    const second = within(region)
      .getByRole('group', { name: '2 of 5' });

    expect(description).toBe('carousel');
    expect(second.textContent).toBe('Two');
  });

  it('leaves only the slides of its page within reach', () => {
    const { rerender } = render(<Carousel label="Releases" items={slides} />);

    const one = reachable();

    expect(one).toEqual(['1 of 5']);

    rerender(
      <Carousel
        label="Releases"
        items={slides}
        slidesPerPage={2}
      />,
    );

    const two = reachable();

    expect(two).toEqual(['1 of 5', '2 of 5']);
  });

  it('has a dot for each page, a last one that is not full included', () => {
    render(
      <Carousel
        label="Releases"
        items={slides}
        slidesPerPage={2}
      />,
    );

    const pages = pageNames();
    const current = screen.getByRole('button', { current: true })
      .getAttribute('aria-label');

    expect(pages).toEqual([
      'Go to page 1',
      'Go to page 2',
      'Go to page 3',
    ]);

    expect(current).toBe('Go to page 1');
  });

  it('has no controls when everything fits on one page', () => {
    render(
      <Carousel
        label="Releases"
        items={some}
        slidesPerPage={3}
        autoplay={4000}
      />,
    );

    const shown = reachable();
    const buttons = screen.queryAllByRole('button');

    expect(buttons).toHaveLength(0);
    expect(shown).toEqual(['1 of 2', '2 of 2']);
  });

  it('says its words in the language of the owner', () => {
    render(
      <Carousel
        label="Versionen"
        items={some}
        autoplay={4000}
        previousLabel="Zurück"
        nextLabel="Weiter"
        pauseLabel="Anhalten"
        slideLabel={(place, count) => {
          return `${String(place)} von ${String(count)}`;
        }}
        pageLabel={(page) => {
          return `Seite ${String(page)}`;
        }}
      />,
    );

    const shown = reachable();
    const names = screen.getAllByRole('button')
      .map((button) => {
        return button.getAttribute('aria-label');
      });

    expect(names).toEqual([
      'Zurück',
      'Seite 1',
      'Seite 2',
      'Weiter',
      'Anhalten',
    ]);

    expect(shown).toEqual(['1 von 2']);
  });

  it('offers to pause only when it moves by itself', async () => {
    const { rerender } = render(<Carousel label="Releases" items={slides} />);
    const none = screen.queryByRole('button', { name: 'Pause rotation' });

    expect(none).toBeNull();

    rerender(
      <Carousel
        label="Releases"
        items={slides}
        autoplay={4000}
      />,
    );

    const pause = screen.getByRole('button', { name: 'Pause rotation' });

    await userEvent.click(pause);

    const start = screen.queryByRole('button', { name: 'Start rotation' });

    expect(start).not.toBeNull();
  });

  it('has nothing to pause while the reader asks for less motion', () => {
    const setStill = prefersStill();

    render(
      <Carousel
        label="Releases"
        items={slides}
        autoplay={4000}
      />,
    );

    const asked = screen.queryByRole('button', { name: 'Pause rotation' });

    act(() => {
      setStill(false);
    });

    const after = screen.queryByRole('button', { name: 'Pause rotation' });

    expect(asked).toBeNull();
    expect(after).not.toBeNull();
  });
});
