import { Material, Switch } from '@burni-ui/react';
import { type FC, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import {
  cdp,
  page,
  userEvent,
} from 'vitest/browser';

type MouseEventType = 'mousePressed' | 'mouseMoved' | 'mouseReleased';

interface Setting {
  readonly checked: boolean;
  readonly rtl?: boolean;
  readonly tier?: 'chrome' | 'flat';
}

const Owner: FC = () => {
  const [checked, setChecked] = useState(false);

  return (
    <Switch
      checked={checked}
      onCheckedChange={setChecked}
      label="Index"
      showLabel
    />
  );
};

const nextFrame = (): Promise<number> => {
  return new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });
};

it('carries its thumb across rather than dropping it at the far end', async () => {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);

  root.render(<Owner />);

  const control = page.getByRole('switch', { name: 'Index' });

  await expect.element(control).toBeInTheDocument();

  const thumb = document.querySelector('.burni-switch__thumb');

  const readLeft = (): number => {
    return thumb?.getBoundingClientRect().left ?? 0;
  };

  const start = readLeft();
  const lefts: number[] = [];

  const settled = (): boolean => {
    const last = lefts.slice(-5);

    return last
      .every((left) => {
        return left > start + 5 && left === last[0];
      });
  };

  // Until it lands, not for a count of frames: a slow machine clicks late.
  const watch = async (): Promise<void> => {
    while (lefts.length < 5 || !settled()) {
      await nextFrame();

      const left = readLeft();

      lefts.push(left);
    }
  };

  const watching = watch();

  await userEvent.click(page.getByText('Index'));
  await watching;

  const end = Math.max(...lefts);
  const between = lefts
    .filter((left) => {
      return left > start + 1 && left < end - 1;
    });

  expect(between.length).toBeGreaterThan(1);

  root.unmount();
  host.remove();
});

const TRACK = '.burni-switch';

const draw = async ({
  checked,
  rtl = false,
  tier = 'chrome',
}: Setting) => {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const told: boolean[] = [];

  const Held: FC = () => {
    const [on, setOn] = useState(checked);

    const change = (next: boolean): void => {
      told.push(next);
      setOn(next);
    };

    return (
      <Material tier={tier} dir={rtl ? 'rtl' : 'ltr'}>
        <Switch
          checked={on}
          onCheckedChange={change}
          label="Index"
          showLabel
        />
      </Material>
    );
  };

  root.render(<Held />);
  const control = page.getByRole('switch', { name: 'Index' });

  await expect.element(control).toBeInTheDocument();

  const track = host.querySelector(TRACK);

  if (!(track instanceof HTMLElement)) {
    throw new TypeError('no switch was drawn');
  }

  const { left, top } = track.getBoundingClientRect();

  // A real pointer, since a made-up one cannot be captured.
  const mouse = async (type: MouseEventType, x: number): Promise<void> => {
    await cdp().send('Input.dispatchMouseEvent', {
      type,
      x: left + x,
      y: top + 10,
      button: 'left',
      buttons: type === 'mouseReleased' ? 0 : 1,
      clickCount: 1,
    });
  };

  const clean = (): void => {
    root.unmount();
    host.remove();
  };

  const drawn = {
    host,
    track,
    told,
    mouse,
    clean,
  };

  return drawn;
};

const opacity = (host: HTMLElement): number => {
  const cover = host.querySelector('.burni-lens__cover');

  return cover === null ? Number.NaN : Number.parseFloat(getComputedStyle(cover).opacity);
};

const knob = (host: HTMLElement): number => {
  return host
    .querySelector('.burni-lens')
    ?.getBoundingClientRect().width ?? 0;
};

it('grows into clear glass while it is held, and settles back', async () => {
  const {
    host,
    mouse,
    clean,
  } = await draw({ checked: true });
  const rest = knob(host);

  await mouse('mousePressed', 30);

  await expect.poll(() => {
    return knob(host);
  }).toBeCloseTo(42);

  await expect.poll(() => {
    return opacity(host);
  }).toBeCloseTo(0.05);

  const scene = host.querySelector('.burni-lens__scene');
  const bend = scene === null ? 'none' : getComputedStyle(scene).filter;
  const map = host
    .querySelector('feImage')
    ?.getAttribute('href');

  await mouse('mouseReleased', 30);

  await expect.poll(() => {
    return knob(host);
  }).toBeCloseTo(26.25);

  await expect.poll(() => {
    return opacity(host);
  }).toBe(1);

  expect(rest).toBeCloseTo(26.25);
  expect(bend).toContain('url(');
  expect(map).toContain('data:image/png');

  clean();
});

it('stays solid on a flat surface, and still grows', async () => {
  const {
    host,
    mouse,
    clean,
  } = await draw({
    checked: true,
    tier: 'flat',
  });

  await mouse('mousePressed', 30);

  await expect.poll(() => {
    return knob(host);
  }).toBeCloseTo(42);

  const solid = opacity(host);

  await mouse('mouseReleased', 30);

  expect(solid).toBe(1);

  clean();
});

it.each([
  {
    rtl: false,
    from: 8,
    to: 40,
  },
  {
    rtl: true,
    from: 36,
    to: 4,
  },
])('is dragged across once, and the click that ends the drag does not undo it (rtl $rtl)', async ({
  rtl,
  from,
  to,
}) => {
  const {
    track,
    told,
    mouse,
    clean,
  } = await draw({
    checked: false,
    rtl,
  });

  await mouse('mousePressed', from);
  await mouse('mouseMoved', (from + to) / 2);
  await mouse('mouseMoved', to);
  await mouse('mouseReleased', to);

  await expect.poll(() => {
    return track.dataset.state;
  }).toBe('checked');

  await mouse('mousePressed', to);
  await mouse('mouseReleased', to);

  await expect.poll(() => {
    return track.dataset.state;
  }).toBe('unchecked');

  expect(told).toEqual([true, false]);

  clean();
});

const SIDES = [
  { rtl: false },
  { rtl: true },
];

it.each(SIDES)('keeps its knob inside the track at both ends (rtl $rtl)', async ({ rtl }) => {
  const ends = [false, true];

  for (const checked of ends) {
    const {
      host,
      track,
      clean,
    } = await draw({
      checked,
      rtl,
    });
    const box = track.getBoundingClientRect();
    const lens = host
      .querySelector('.burni-switch__thumb')
      ?.getBoundingClientRect();
    const start = Math.round((lens?.left ?? 0) - box.left);

    const expected = checked === rtl ? 2 : 16;

    expect(start).toBe(expected);

    clean();
  }
});

it('is not taken by the other mouse button', async () => {
  const { host, clean } = await draw({ checked: true });

  await page.getByText('Index').click();
  await userEvent.click(host.querySelector(TRACK) ?? host, { button: 'right' });

  const width = knob(host);

  expect(width).toBeCloseTo(26.25);

  clean();
});
