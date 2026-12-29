import { Dialog, Material } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const SIZES = [
  'sm',
  'md',
  'lg',
] as const;
const ROOT = '.burni-dialog';
const SCRIM = '.burni-dialog__scrim';

const settle = async (): Promise<void> => {
  await expect.poll(() => {
    return one(SCRIM).getAnimations({ subtree: true }).length;
  }).toBe(0);
};

describe('a dialog', () => {
  it('has three widths, and gives way on a narrow screen', async () => {
    await page.viewport(900, 700);

    const widths: number[] = [];

    for (const size of SIZES) {
      await stage.draw(
        <Dialog
          key={size}
          open
          title="Rename"
          onClose={vi.fn()}
          size={size}
        >
          Body
        </Dialog>,
      );

      const { offsetWidth } = one(ROOT);

      widths.push(offsetWidth);
    }

    await page.viewport(320, 700);

    const { offsetWidth: narrow } = one(ROOT);

    await page.viewport(900, 700);

    expect(widths).toEqual([
      360,
      440,
      640,
    ]);

    expect(narrow).toBe(288);
  });

  it('draws its note and its foot only when it has them', async () => {
    await stage.draw(
      <Dialog
        open
        title="Rename"
        onClose={vi.fn()}
      >
        Body
      </Dialog>,
    );

    const bare = all('.burni-dialog__note, .burni-dialog__foot');

    await stage.draw(
      <Dialog
        open
        title="Rename"
        onClose={vi.fn()}
        note="For everyone"
        footer="Actions"
      >
        Body
      </Dialog>,
    );

    const full = all('.burni-dialog__note, .burni-dialog__foot')
      .map((part) => {
        return part.textContent;
      });

    expect(bare).toHaveLength(0);
    expect(full).toEqual(['For everyone', 'Actions']);
  });

  it('keeps a hidden title for a reader, off the screen', async () => {
    await stage.draw(
      <Dialog
        open
        title="Rename"
        onClose={vi.fn()}
      >
        Body
      </Dialog>,
    );

    const { offsetWidth: drawn } = one('.burni-dialog__title');

    await stage.draw(
      <Dialog
        open
        title="Rename"
        hideTitle
        onClose={vi.fn()}
      >
        Body
      </Dialog>,
    );

    const { offsetWidth: hidden, textContent } = one('.burni-dialog__title');

    expect(drawn).toBeGreaterThan(1);
    expect(hidden).toBe(1);
    expect(textContent).toBe('Rename');
  });

  it('is opaque on a flat surface and glass on any other', async () => {
    await stage.draw(
      <Dialog
        open
        title="Rename"
        onClose={vi.fn()}
      >
        Body
      </Dialog>,
    );

    const [glass] = styles(ROOT, 'backdrop-filter');

    await stage.draw(
      <Material key="flat" tier="flat">
        <Dialog
          open
          title="Rename"
          onClose={vi.fn()}
        >
          Body
        </Dialog>
      </Material>,
    );

    const [flat] = styles(ROOT, 'backdrop-filter');

    expect(glass).not.toBe('none');
    expect(flat).toBe('none');
  });
});

describe('a plain dialog', () => {
  it('leaves no gap for a body with nothing in it', async () => {
    const bodies = [];
    const contents = ['Body', null];

    for (const children of contents) {
      await stage.draw(
        <Dialog
          open
          title="Rename"
          onClose={vi.fn()}
        >
          {children}
        </Dialog>,
      );

      bodies.push(...styles('.burni-dialog__body', 'margin-top'));
    }

    expect(bodies).toEqual(['12px', '0px']);
  });

  it('pads itself once, and lets its body run as long as it is', async () => {
    await stage.draw(
      <Dialog
        open
        title="Rename"
        footer="Actions"
        onClose={vi.fn()}
      >
        Body
      </Dialog>,
    );

    const [root] = styles(ROOT, 'padding-left');
    const [head] = styles('.burni-dialog__head', 'padding-left');
    const [body] = styles('.burni-dialog__body', 'overflow-y');
    const [foot] = styles('.burni-dialog__foot', 'border-top-width');

    expect([root, head]).toEqual(['20px', '0px']);
    expect(body).toBe('visible');
    expect(foot).toBe('0px');
  });
});

describe('a tall dialog', () => {
  it('scrolls its body between a head and a foot that stay', async () => {
    await page.viewport(900, 700);

    const height = { height: '2000px' };
    const tower = <div style={height}>Long</div>;

    await stage.draw(
      <Dialog
        open
        variant="tall"
        title="Log"
        footer="Actions"
        onClose={vi.fn()}
      >
        {tower}
      </Dialog>,
    );

    await settle();

    const root = one(ROOT);
    const body = one('.burni-dialog__body');
    const foot = one('.burni-dialog__foot');
    const before = foot.getBoundingClientRect().bottom;

    body.scrollTop = 500;

    const after = foot.getBoundingClientRect().bottom;
    const edge = root.getBoundingClientRect().bottom;
    const { scrollTop } = body;
    const [headPad] = styles('.burni-dialog__head', 'padding-left');
    const [footRule] = styles('.burni-dialog__foot', 'border-top-width');

    expect(root.offsetHeight).toBe(532);
    expect(scrollTop).toBe(500);
    expect(after).toBe(before);
    expect(after).toBeCloseTo(edge, 0);
    expect(headPad).toBe('20px');
    expect(footRule).toBe('1px');
    expect(root.dataset.variant).toBe('tall');
  });

  it('has a small close button, which a plain dialog does not', async () => {
    await stage.draw(
      <Dialog
        open
        title="Log"
        onClose={vi.fn()}
      >
        Body
      </Dialog>,
    );

    const plain = all(`${ROOT} button`);

    await stage.draw(
      <Dialog
        open
        variant="tall"
        title="Log"
        onClose={vi.fn()}
      >
        Body
      </Dialog>,
    );

    const [close, ...others] = all(`${ROOT} button`);

    expect(plain).toHaveLength(0);
    expect(others).toHaveLength(0);
    expect(close?.dataset.size).toBe('sm');
    expect(close?.getAttribute('aria-label')).toBe('Close');
  });
});

describe('opening and closing', () => {
  const draw = async (open: boolean, onClose = vi.fn()): Promise<void> => {
    await stage.draw(
      <>
        <button type="button">Outside</button>
        <Dialog
          open={open}
          title="Rename"
          onClose={onClose}
        >
          <button type="button" className="first">First</button>
          <button type="button" className="last">Last</button>
        </Dialog>
      </>,
    );
  };

  it('covers the page while open, fades as it leaves, and is gone after', async () => {
    await draw(false);

    const [shut] = styles(SCRIM, 'display');

    await draw(true);

    const [open] = styles(SCRIM, 'display');
    const [arriving] = styles(ROOT, 'animation-name');
    const [rise] = styles(ROOT, 'animation-duration');
    const [dimming] = styles(SCRIM, 'animation-name');
    const [dim] = styles(SCRIM, 'animation-duration');

    await settle();
    await draw(false);

    await expect.poll(() => {
      return styles(ROOT, 'animation-name');
    }, { interval: 10 }).not.toEqual([arriving]);

    const [leaving] = styles(SCRIM, 'display');
    const [scrimGoing] = styles(SCRIM, 'animation-name');
    const [leave] = styles(ROOT, 'animation-duration');
    const [scrimLeave] = styles(SCRIM, 'animation-duration');
    const [pointer] = styles(ROOT, 'pointer-events');
    const [glass] = styles(ROOT, 'backdrop-filter');

    expect([
      shut,
      open,
      leaving,
    ]).toEqual([
      'none',
      'grid',
      'grid',
    ]);

    expect(dimming).not.toBe('none');
    expect(dim).toBe(rise);
    expect(glass).not.toBe('none');
    expect(['none', dimming]).not.toContain(scrimGoing);
    expect(leave).not.toBe(rise);
    expect(scrimLeave).toBe(leave);
    expect(pointer).toBe('none');

    await expect.poll(() => {
      return styles(SCRIM, 'display');
    }).toEqual(['none']);
  });

  it('holds focus inside and the page still, then gives both back', async () => {
    await draw(false);

    const outside = one('button');

    outside.focus();
    await draw(true);

    await expect.poll(() => {
      return document.activeElement?.className;
    }).toContain('first');

    const locked = getComputedStyle(document.body).overflow;

    await userEvent.keyboard('{Tab}{Tab}');

    const wrapped = document.activeElement?.className;

    await draw(false);

    expect(locked).toBe('hidden');
    expect(wrapped).toContain('first');

    await expect.poll(() => {
      return document.activeElement === outside;
    }).toBe(true);

    await expect.poll(() => {
      return getComputedStyle(document.body).overflow;
    }).not.toBe('hidden');
  });

  it('closes when the page behind it is pressed', async () => {
    const onClose = vi.fn();

    await draw(true, onClose);
    await settle();

    // Zag takes pointer events off the page behind and listens on the document instead.
    await userEvent.click(one(SCRIM), {
      force: true,
      position: {
        x: 5,
        y: 5,
      },
    });

    await expect.poll(() => {
      return onClose.mock.calls.length;
    }).toBe(1);
  });

  it.each(['dialog', 'tall'] as const)('leaves no browser margin round its title and note, %s', async (variant) => {
    await stage.draw(
      <Dialog
        open
        variant={variant}
        title="Rename"
        note="For everyone"
        onClose={vi.fn()}
      >
        Body
      </Dialog>,
    );

    await settle();

    const { bottom: foot } = one('.burni-dialog__note').getBoundingClientRect();
    const { top: body } = one('.burni-dialog__body').getBoundingClientRect();

    const title = styles('.burni-dialog__title', 'margin');
    const note = styles('.burni-dialog__note', 'margin');

    expect(title).toEqual(['0px']);
    expect(note).toEqual(['6px 0px 0px']);
    expect(body - foot).toBeGreaterThanOrEqual(12);
  });
});
