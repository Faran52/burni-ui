import {
  Drawer,
  Material,
  type MaterialProps,
  Popover,
  Slider,
} from '@burni-ui/react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import {
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();
const noop = vi.fn();
const PANEL = '.burni-popover';
const BENT = 'url(';

const draw = async (props: Partial<MaterialProps> = {}, body = 'Failed only'): Promise<void> => {
  await stage.draw(
    <Material {...props}>
      <Popover trigger="Filters" title="Filters">{body}</Popover>
    </Material>,
  );
};

const open = async (): Promise<void> => {
  const trigger = page.getByRole('button', { name: 'Filters' });

  await userEvent.click(trigger);
  await still(PANEL);
};

const bend = (): string => {
  return one(PANEL).style.getPropertyValue('--glass-bend');
};

const behind = (): string => {
  const panel = one(PANEL);

  return getComputedStyle(panel, '::before').backdropFilter;
};

afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.style.removeProperty('--glass-clear');
});

describe('glass', () => {
  it('bends what is behind its edge, and its arrow does not', async () => {
    await draw();
    await open();
    await expect.poll(behind).toContain(BENT);

    const [arrow] = styles(`${PANEL} [data-part="arrow-tip"]`, 'backdrop-filter');

    expect(arrow).toContain('blur');
    expect(arrow).not.toContain(BENT);
  });

  it('bends to the size it takes', async () => {
    await draw();
    await open();
    await expect.poll(bend).toContain(BENT);

    const before = bend();

    await draw({}, 'Failed only, and every one that was started by hand and stopped before the end of its run');
    await expect.poll(bend).not.toBe(before);

    const after = behind();

    expect(after).toContain(BENT);
  });

  it('is left straight where refraction is turned off, and is still glass', async () => {
    await draw();
    await open();
    await expect.poll(bend).toContain(BENT);
    await draw({ refraction: false });

    const straight = behind();
    const none = bend();

    expect(none).toBe('');
    expect(straight).toContain('blur');
    expect(straight).not.toContain(BENT);
  });

  it('takes no refraction of its own from a Material that says nothing about it', async () => {
    await stage.draw(
      <Material refraction={false}>
        <Material tier="chrome">
          <Popover trigger="Filters" title="Filters">Failed only</Popover>
        </Material>
      </Material>,
    );

    await open();

    const none = bend();

    expect(none).toBe('');
  });

  it('is left straight in a browser that cannot bend a backdrop', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Version/27.0 Safari/605.1.15');
    await draw();
    await open();

    const straight = behind();
    const none = bend();

    expect(none).toBe('');
    expect(straight).toContain('blur');
  });

  it('is left straight where the page may not draw on a canvas', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    // A width no other test draws, so no map is kept for it.
    await draw({}, 'Started by hand');
    await open();

    const straight = behind();
    const none = bend();

    expect(none).toBe('');
    expect(straight).toContain('blur');
  });

  it('is square where it lies along the edge of the window', async () => {
    await stage.draw(
      <Drawer
        open
        onClose={noop}
        title="Filters"
      >
        Failed only
      </Drawer>,
    );

    await still('.burni-drawer');

    await expect.poll(() => {
      return one('.burni-drawer').style.getPropertyValue('--glass-bend');
    }).toContain(BENT);

    const [filter] = styles('.burni-drawer', 'backdrop-filter');

    expect(filter).toContain(BENT);
  });

  it('lets more through the clearer it is set', async () => {
    const settings = [
      '0',
      '0.5',
      '1',
    ];
    const { style } = document.documentElement;
    const blurs = [];
    const fills = new Set();

    await draw();
    await open();

    const panel = one(PANEL);

    for (const clear of settings) {
      style.setProperty('--glass-clear', clear);

      const { backdropFilter, backgroundColor } = getComputedStyle(panel, '::before');

      blurs.push(backdropFilter.split(' ')[0]);
      fills.add(backgroundColor);
    }

    expect(blurs).toStrictEqual([
      'blur(36px)',
      'blur(30px)',
      'blur(2px)',
    ]);

    expect(fills.size).toBe(3);
  });
});

describe('the quieter inks', () => {
  // As it is painted, for a mixed colour is reported in the space it was mixed in.
  const inksOf = (element: HTMLElement): readonly string[] => {
    const names = [
      '--foreground',
      '--foreground-2',
      '--muted-foreground',
    ];
    const pen = document.createElement('canvas')
      .getContext('2d');
    const probe = document.createElement('i');

    element.append(probe);

    const inks = names
      .map((name) => {
        probe.style.color = `var(${name})`;

        const { color } = getComputedStyle(probe);

        if (pen !== null) {
          pen.fillStyle = color;
          pen.fillRect(0, 0, 1, 1);
        }

        return pen
          ?.getImageData(0, 0, 1, 1)
          .data.join(' ') ?? '';
      });

    probe.remove();

    return inks;
  };

  const inksAt = (clear: string): readonly string[] => {
    document.documentElement.style.setProperty('--glass-clear', clear);

    const panel = one(PANEL);

    return inksOf(panel);
  };

  it('start as the page has them, and near the full one as the glass clears', async () => {
    await draw();
    await open();

    const ofPage = inksOf(document.body);
    const tinted = inksAt('0');
    const middle = inksAt('0.5');
    const clear = inksAt('1');
    const apart = new Set([...tinted, ...middle]);

    expect(tinted).toEqual(ofPage);
    expect(apart.size).toBe(5);
    expect(new Set(clear).size).toBe(1);
  });

  it('stay as the page has them on a flat panel', async () => {
    await draw({ tier: 'flat' });
    await open();

    const ofPage = inksOf(document.body);
    const clear = inksAt('1');

    expect(clear).toEqual(ofPage);
  });
});

describe('a held knob', () => {
  it.each([
    {
      refraction: true,
      bent: BENT,
    },
    {
      refraction: false,
      bent: 'none',
    },
  ])('bends the track under it only with refraction, $refraction', async ({ refraction, bent }) => {
    await stage.draw(
      <Material refraction={refraction}>
        <Slider
          label="Volume"
          value={50}
          onValueChange={noop}
        />
      </Material>,
    );

    const thumb = one('.burni-slider__thumb');
    const {
      left,
      top,
      width,
      height,
    } = thumb.getBoundingClientRect();

    thumb.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      cancelable: true,
      button: 0,
      pointerId: 1,
      isPrimary: true,
      clientX: left + width / 2,
      clientY: top + height / 2,
    }));

    await expect.poll(() => {
      return one('.burni-slider').hasAttribute('data-dragging');
    }).toBe(true);

    await still('.burni-slider');

    const [scene] = styles('.burni-lens__scene', 'filter');

    expect(scene).toContain(bent);

    document.dispatchEvent(new PointerEvent('pointerup', {
      bubbles: true,
      pointerId: 1,
    }));
  });
});
