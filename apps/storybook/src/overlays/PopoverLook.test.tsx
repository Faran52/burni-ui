import {
  Material,
  Popover,
  type PopoverProps,
} from '@burni-ui/react';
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

const PANEL = '.burni-popover';
const LAYERS = `${PANEL}, ${PANEL} *`;
const ROOM = { padding: '200px' };

const draw = async (props: Partial<PopoverProps> = {}): Promise<void> => {
  await stage.draw(
    <>
      <div style={ROOM}>
        <Popover
          trigger="Open"
          title="Filters"
          {...props}
        >
          <button type="button">Inside</button>
        </Popover>
      </div>
      <button type="button" className="outside">Outside</button>
    </>,
  );
};

const trigger = (): HTMLElement => {
  return one('.burni-button');
};

const shown = (): string[] => {
  return styles(PANEL, 'display');
};

const open = async (): Promise<void> => {
  await userEvent.click(trigger());
  await expect.poll(shown).toEqual(['grid']);

  await expect.poll(() => {
    return one(PANEL).getAnimations().length;
  }).toBe(0);
};

describe('a popover', () => {
  it('draws its note only when it has one', async () => {
    await draw();

    const bare = all('.burni-popover__note');

    await draw({ note: 'Applies at once' });

    const { textContent } = one('.burni-popover__note');
    const margins = styles('.burni-popover__title, .burni-popover__note', 'margin');

    expect(bare).toHaveLength(0);
    expect(textContent).toBe('Applies at once');
    expect(margins).toEqual(['0px', '0px']);
  });

  it('floats its close button beside the text when its title is only for a reader', async () => {
    await draw();
    await open();

    const { offsetWidth: drawn } = one('.burni-popover__title');
    const { offsetTop: below } = one('.burni-popover__body');
    const [pad] = styles(PANEL, 'padding-right');

    await draw({ hideTitle: true });

    const { offsetWidth: hidden } = one('.burni-popover__title');
    const { offsetTop: top } = one('.burni-popover__body');
    const [room] = styles(PANEL, 'padding-right');
    const close = one('.burni-popover__close').getBoundingClientRect();
    const body = one('.burni-popover__body').getBoundingClientRect();

    expect(drawn).toBeGreaterThan(1);
    expect(hidden).toBe(1);
    expect(top).toBeLessThan(below);
    expect([pad, room]).toEqual(['12px', '32px']);
    expect(close.left).toBeGreaterThanOrEqual(body.right);
  });

  it('stands on the side it is told to, its arrow between, and moves when told again', async () => {
    await page.viewport(900, 700);
    await draw();
    await open();

    const { top } = one(PANEL).getBoundingClientRect();
    const { bottom } = trigger().getBoundingClientRect();
    const arrow = one(`${PANEL} [data-part="arrow"]`).getBoundingClientRect();

    await draw({ placement: 'right' });

    expect(top).toBeGreaterThan(bottom);
    expect(arrow.width).toBeGreaterThan(0);
    expect(arrow.top).toBeGreaterThanOrEqual(bottom);

    await expect.poll(() => {
      return one(PANEL).getBoundingClientRect().left - trigger().getBoundingClientRect().right;
    }).toBeGreaterThan(0);
  });

  it('passes its name, size and variant to its button', async () => {
    await draw({
      size: 'sm',
      variant: 'primary',
      label: 'More',
    });

    const { size, variant } = trigger().dataset;
    const name = trigger().getAttribute('aria-label');

    expect([
      size,
      variant,
      name,
    ]).toEqual([
      'sm',
      'primary',
      'More',
    ]);
  });

  it('is opaque on a flat surface and glass on any other', async () => {
    await draw();

    const glass = new Set(styles(LAYERS, 'backdrop-filter'));

    await stage.draw(
      <Material key="flat" tier="flat">
        <Popover trigger="Open" title="Filters">Body</Popover>
      </Material>,
    );

    const flat = new Set(styles(LAYERS, 'backdrop-filter'));

    expect(glass.size).toBeGreaterThan(1);
    expect(flat).toEqual(new Set(['none']));
  });
});

describe('leaving a popover', () => {
  it('fades out where it stood, then gives focus back', async () => {
    await draw();
    await open();

    await expect.poll(() => {
      return one(PANEL).contains(document.activeElement);
    }).toBe(true);

    await userEvent.keyboard('{Escape}');

    const leaving = shown();

    expect(leaving).toEqual(['grid']);
    await expect.poll(shown).toEqual(['none']);

    await expect.poll(() => {
      return document.activeElement === trigger();
    }).toBe(true);
  });

  it('closes when the page is pressed, and blocks the page only when modal', async () => {
    const onOpenChange = vi.fn();

    await draw({ onOpenChange });
    await open();

    const [free] = styles('body', 'pointer-events');

    await userEvent.click(one('.outside'));
    await expect.poll(shown).toEqual(['none']);
    await draw({ modal: true });
    await open();

    const [blocked] = styles('body', 'pointer-events');

    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect([free, blocked]).toEqual(['auto', 'none']);
  });
});
