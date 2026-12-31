import {
  Material,
  Menu,
  type MenuItem,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { finishAll, slowLeaving } from '../utils/holdUtils.ts';
import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

import type { CSSProperties } from 'react';

const SUB: readonly MenuItem[] = [
  {
    value: 'json',
    label: 'As JSON',
  },
];

const ITEMS: readonly MenuItem[] = [
  {
    value: 'copy',
    label: 'Copy',
    detail: 'The whole session',
    hint: 'C',
    icon: <svg width={14} height={14} />,
  },
  {
    value: 'export',
    label: 'Export',
    items: SUB,
  },
  {
    value: 'delete',
    label: 'Delete',
    intent: 'destructive',
    group: 'Danger',
  },
  {
    value: 'archive',
    label: 'Archive',
    disabled: true,
    group: 'Danger',
  },
];

const KEYED: readonly MenuItem[] = [
  {
    value: 'jump',
    label: 'قفز',
    hint: '⌘J',
  },
];

const stage = createStage();

const PANEL = '.burni-menu:not(.burni-menu__sub)';

const open = async (): Promise<void> => {
  await userEvent.click(one('button'));

  await expect.poll(() => {
    return styles(PANEL, 'display');
  }).toEqual(['block']);

  // Zag 1.50 moves the focus a frame after it opens, and a letter typed before that is lost.
  await expect.poll(() => {
    return one(PANEL).contains(document.activeElement);
  }).toBe(true);
};

// A sticky header or the like, which a menu has to stand over.
const BENEATH: CSSProperties = {
  position: 'fixed',
  inset: '48px 0 0',
  zIndex: 1,
};

const rowOf = (label: string): HTMLElement => {
  const row = all('.burni-option')
    .find((option) => {
      return option.querySelector('.burni-option__label')?.textContent === label;
    });

  if (row === undefined) {
    throw new Error(`No row reads ${label}.`);
  }

  return row;
};

const holds = (label: string, part: string): boolean => {
  return rowOf(label).querySelector(part) !== null;
};

describe('a menu row', () => {
  it('draws only what its item carries', async () => {
    await stage.draw(
      <Menu
        trigger="Actions"
        items={ITEMS}
        onSelect={vi.fn()}
      />,
    );

    await open();

    const carried = [
      '.burni-option__icon',
      '.burni-option__hint',
      '.burni-option__state',
      '.burni-menu__into',
    ]
      .map((part) => {
        const found = [
          'Copy',
          'Export',
          'Delete',
        ]
          .map((label) => {
            return holds(label, part);
          });

        return found.join(' ');
      });

    expect(carried).toEqual([
      'true false false',
      'true false false',
      'false false false',
      'false true false',
    ]);
  });

  it('keeps one height for all when any has a detail', async () => {
    await stage.draw(
      <Menu
        trigger="Actions"
        items={ITEMS}
        onSelect={vi.fn()}
      />,
    );

    await open();

    const heights = [
      'Copy',
      'Export',
      'Delete',
      'Archive',
    ]
      .map((label) => {
        return rowOf(label).offsetHeight;
      });
    const level = heights
      .every((height) => {
        return height === heights[0];
      });

    expect(level).toBe(true);
    expect(rowOf('Copy').textContent).toContain('The whole session');
  });

  it('reads as a warning when it destroys, and dim when it cannot be used', async () => {
    await stage.draw(
      <Menu
        trigger="Actions"
        items={ITEMS}
        onSelect={vi.fn()}
      />,
    );

    await open();
    await userEvent.unhover(document.body);

    const colorOf = (label: string): string => {
      const row = rowOf(label);

      return getComputedStyle(row).color;
    };

    const opacities = ['Delete', 'Archive']
      .map((label) => {
        const row = rowOf(label);

        return getComputedStyle(row).opacity;
      });
    const warning = colorOf('Delete');
    const plain = colorOf('Export');
    const dim = colorOf('Archive');
    const intents = all('[data-intent]')
      .map((row) => {
        return row.dataset.intent;
      });

    expect(warning).not.toBe(plain);
    expect(dim).toBe(plain);
    expect(opacities).toEqual(['1', '0.45']);
    expect(intents).toEqual(['destructive']);
  });

  it('ticks a state that is on, and says whether it is one of many', async () => {
    const states: readonly MenuItem[] = [
      {
        value: 'wrap',
        label: 'Wrap',
        checked: true,
      },
      {
        value: 'dark',
        label: 'Dark',
        checked: false,
        exclusive: true,
      },
    ];

    await stage.draw(
      <Menu
        trigger="View"
        items={states}
        onSelect={vi.fn()}
      />,
    );

    await open();

    const roles = ['Wrap', 'Dark']
      .map((label) => {
        return rowOf(label).getAttribute('role');
      });
    const ticks = styles('.burni-option__state', 'visibility');

    expect(roles).toEqual(['menuitemcheckbox', 'menuitemradio']);
    expect(ticks).toEqual(['visible', 'hidden']);

    // Many can be on, so the menu waits for the next; one of many is a choice, so it closes.
    await userEvent.click(rowOf('Wrap'));

    const waiting = one('button').getAttribute('aria-expanded');

    expect(waiting).toBe('true');

    await userEvent.click(rowOf('Dark'));

    await expect.poll(() => {
      return one('button').getAttribute('aria-expanded');
    }).not.toBe('true');
  });
});

describe('a submenu', () => {
  it('draws its own row with all its item carries', async () => {
    const items: readonly MenuItem[] = [
      {
        value: 'purge',
        label: 'Purge',
        detail: 'Cannot be undone',
        icon: <svg width={14} height={14} />,
        intent: 'destructive',
        items: SUB,
      },
      {
        value: 'move',
        label: 'Move',
        disabled: true,
        items: SUB,
      },
    ];

    await stage.draw(
      <Menu
        trigger="Actions"
        items={items}
        onSelect={vi.fn()}
      />,
    );

    await open();

    const purge = rowOf('Purge');
    const move = rowOf('Move');
    const { opacity } = getComputedStyle(move);
    const icons = purge.querySelectorAll('.burni-option__icon');
    const [chevron] = styles('.burni-menu__into', 'color');
    const [ink] = styles('.burni-option', 'color');

    expect(purge.textContent).toContain('Cannot be undone');
    expect(purge.dataset.intent).toBe('destructive');
    expect(icons).toHaveLength(1);
    expect(opacity).toBe('0.45');
    expect(chevron).not.toBe(ink);
  });

  it('opens beside its row, with one group heading and one rule between groups in the parent', async () => {
    await stage.draw(
      <Menu
        trigger="Actions"
        items={ITEMS}
        onSelect={vi.fn()}
      />,
    );

    await open();

    const headings = all('.burni-menu__label')
      .map((heading) => {
        return heading.textContent;
      });
    const rules = all('.burni-menu__separator').length;
    const shut = styles('.burni-menu__sub', 'display');

    expect(headings).toEqual(['Danger']);
    expect(rules).toBe(1);
    expect(shut).toEqual(['none']);

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}');

    await expect.poll(() => {
      return styles('.burni-menu__sub', 'display');
    }).toEqual(['block']);

    await expect.poll(() => {
      return one('.burni-menu__sub').getBoundingClientRect().left - rowOf('Export').getBoundingClientRect().right;
    }).toBeGreaterThanOrEqual(0);

    // Back the way it came: the parent takes the keyboard again.
    await userEvent.keyboard('{ArrowLeft}');

    await expect.poll(() => {
      return styles('.burni-menu__sub', 'display');
    }).toEqual(['none']);

    const parent = styles(PANEL, 'display');

    expect(parent).toEqual(['block']);
  });

  it('leaves its parent over the page when it opens', async () => {
    await stage.draw(
      <>
        <Menu
          trigger="Actions"
          items={ITEMS}
          onSelect={vi.fn()}
        />
        <div style={BENEATH} />
      </>,
    );

    await open();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}');

    await expect.poll(() => {
      return styles('.burni-menu__sub', 'display');
    }).toEqual(['block']);

    const copy = rowOf('Copy');
    const { left, top } = copy.getBoundingClientRect();
    const topmost = document.elementFromPoint(left + 8, top + 8);
    const uncovered = copy.contains(topmost);

    expect(uncovered).toBe(true);
  });

  it('stays shut when its row is disabled, by pointer or by keyboard', async () => {
    const items: readonly MenuItem[] = [
      {
        value: 'export',
        label: 'Export',
        disabled: true,
        items: SUB,
      },
      {
        value: 'copy',
        label: 'Copy',
      },
    ];

    await stage.draw(
      <Menu
        trigger="Actions"
        items={items}
        onSelect={vi.fn()}
      />,
    );

    await open();

    const spoken = rowOf('Export').getAttribute('aria-disabled');

    expect(spoken).toBe('true');

    await userEvent.keyboard('{ArrowDown}');

    const lit = one(`${PANEL} [data-highlighted]`).textContent;

    expect(lit).toBe('Copy');

    await userEvent.keyboard('{Home}{ArrowRight}');

    await new Promise((resolve) => {
      setTimeout(resolve, 300);
    });

    const sub = styles('.burni-menu__sub', 'display');

    expect(sub).not.toContain('block');
  });
});

describe('a menu', () => {
  it('stands at the edge it is told to, of a button with an id of its own', async () => {
    const room = { paddingInline: '250px' };

    await page.viewport(900, 700);

    const edges = async (align: 'start' | 'end'): Promise<string> => {
      await stage.draw(
        <div key={align} style={room}>
          <Menu
            trigger="A"
            items={ITEMS}
            onSelect={vi.fn()}
            align={align}
            id="actions"
          />
        </div>,
      );

      await open();

      const near = (side: 'left' | 'right'): boolean => {
        const trigger = one('#actions').getBoundingClientRect()[side];

        return Math.abs(trigger - (one(PANEL).parentElement?.getBoundingClientRect()[side] ?? 0)) < 2;
      };

      const left = near('left');
      const right = near('right');

      return `${String(left)} ${String(right)}`;
    };

    const start = await edges('start');
    const end = await edges('end');

    expect(start).toBe('true false');
    expect(end).toBe('false true');
  });

  it('cuts a long label and a long heading to one line rather than stretching', async () => {
    const long = 'A session title that goes on far past anything a menu should have to hold in one line';
    const items: readonly MenuItem[] = [
      {
        value: 'short',
        label: 'Short',
        group: 'One',
      },
      {
        value: 'long',
        label: long,
        group: long,
      },
    ];

    await page.viewport(900, 700);

    await stage.draw(
      <Menu
        trigger="A"
        items={items}
        onSelect={vi.fn()}
      />,
    );

    await open();

    const { offsetWidth: width } = one(PANEL);
    const { scrollWidth, clientWidth } = one('.burni-menu__scroller');
    const headings = all('.burni-menu__label')
      .map((heading) => {
        return heading.scrollHeight;
      });
    const rows = ['Short', long]
      .map((label) => {
        return rowOf(label).offsetHeight;
      });

    expect(width).toBe(320);
    expect(scrollWidth).toBe(clientWidth);
    expect(headings[1]).toBe(headings[0]);
    expect(rows[1]).toBe(rows[0]);
  });

  it('passes its name, size and variant to its button, and its class to its panel', async () => {
    await stage.draw(
      <Menu
        trigger="A"
        items={ITEMS}
        onSelect={vi.fn()}
      />,
    );

    const { offsetHeight: usual } = one('button');
    const [subtle] = styles('button', 'background-image');

    await stage.draw(
      <Menu
        trigger="A"
        items={ITEMS}
        onSelect={vi.fn()}
        size="sm"
        variant="primary"
        label="More"
        className="mine"
      />,
    );

    const { offsetHeight: small } = one('button');
    const [primary] = styles('button', 'background-image');
    const name = one('button').getAttribute('aria-label');
    const mine = one(PANEL).classList.contains('mine');

    expect(small).toBeLessThan(usual);
    expect(primary).not.toBe(subtle);
    expect(name).toBe('More');
    expect(mine).toBe(true);
  });

  it('is opaque on a flat surface and glass on any other', async () => {
    await stage.draw(
      <Menu
        trigger="A"
        items={ITEMS}
        onSelect={vi.fn()}
      />,
    );

    const glass = styles('.burni-menu', 'backdrop-filter');

    await stage.draw(
      <Material key="flat" tier="flat">
        <Menu
          trigger="A"
          items={ITEMS}
          onSelect={vi.fn()}
        />
      </Material>,
    );

    const flat = styles('.burni-menu', 'backdrop-filter');

    expect(glass).not.toContain('none');
    expect(flat).toEqual(['none', 'none']);
  });

  it('keeps a shortcut in the order its keys are read, right to left too', async () => {
    await stage.draw(
      <Material dir="rtl">
        <Menu
          trigger="A"
          items={KEYED}
          onSelect={vi.fn()}
        />
      </Material>,
    );

    await open();

    const { firstChild } = one('.burni-option__hint');
    const places = [0, 1];
    const [modifier, letter] = places
      .map((at) => {
        const range = document.createRange();

        range.setStart(firstChild ?? document.body, at);
        range.setEnd(firstChild ?? document.body, at + 1);

        return range.getBoundingClientRect().left;
      });
    const [direction] = styles(PANEL, 'direction');

    expect(direction).toBe('rtl');
    expect(modifier).toBeLessThan(letter ?? 0);
  });

  it('finds a row by its first letter, stops at the last, and leaves rather than vanishing', async () => {
    await stage.draw(
      <Menu
        trigger="A"
        items={ITEMS}
        onSelect={vi.fn()}
      />,
    );

    await open();
    await userEvent.keyboard('d');

    const lit = (): string | null => {
      return one(`${PANEL} [data-highlighted] .burni-option__label`).textContent;
    };

    await expect.poll(lit).toBe('Delete');
    await userEvent.keyboard('{ArrowDown}');

    const stopped = lit();

    expect(stopped).toBe('Delete');

    slowLeaving();
    await userEvent.keyboard('{Escape}');

    await expect.poll(() => {
      return one(PANEL).getAnimations().length;
    }).toBeGreaterThan(0);

    const leaving = styles(PANEL, 'display');

    expect(leaving).toEqual(['block']);

    finishAll(PANEL);

    await expect.poll(() => {
      return styles(PANEL, 'display');
    }).toEqual(['none']);
  });
});
