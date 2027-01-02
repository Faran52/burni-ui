import { part, selectStyles } from '@burni-ui/design';
import { Select } from '@components/inputs/select/Select.tsx';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { range } from 'es-toolkit';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

const runs = range(200)
  .map((index) => {
    const run = {
      value: String(index),
      label: `Run ${String(index)}`,
    };

    return run;
  });

const names = (): (string | null)[] => {
  return screen.getAllByRole('option')
    .map((option) => {
      return option.textContent;
    });
};

const openList = async (async: boolean): Promise<void> => {
  render(
    <Select
      options={runs}
      value={null}
      onValueChange={vi.fn()}
      label="Run"
      async={async}
    />,
  );

  await userEvent.click(screen.getByRole('combobox'));
};

const isVirtual = (): boolean | undefined => {
  const { className } = part('', selectStyles.listboxVirtual);
  const list = document.querySelector('.burni-listbox');
  const virtual = list?.classList.contains(className.trim());

  return virtual;
};

describe('OptionPanel', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('draws the rows in view, and the later ones as they are scrolled to', async () => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(40);
    await openList(true);

    const first = await waitFor(() => {
      const found = names();

      expect(found).toContain('Run 0');

      return found;
    });
    const scroller = document.querySelector('.burni-listbox__scroller') ?? document.body;

    scroller.scrollTop = 4000;
    fireEvent.scroll(scroller);

    await waitFor(() => {
      const found = names();

      expect(found).not.toContain('Run 0');
    });

    const later = names();
    const virtual = isVirtual();

    expect(first.length).toBeLessThan(50);
    expect(later.length).toBeLessThan(50);
    expect(virtual).toBe(true);
  });

  it('draws every row of a list that is all there', async () => {
    await openList(false);

    const all = names();
    const virtual = isVirtual();

    expect(all).toHaveLength(200);
    expect(virtual).toBe(false);
  });
});
