import {
  Material,
  TimePicker,
  type TimePickerProps,
} from '@burni-ui/react';
import { type FC, useState } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import {
  createStage,
  nextFrame,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const NARROW = { width: '320px' };

const FIELD = '.burni-time-picker .burni-field__shell';
const GROUP = '.burni-date-input';
const TRIGGER = '.burni-time-picker__trigger';
const PANEL = '.burni-time-picker__panel';
const FACE = `${PANEL} .burni-time-dial__face`;
const LIT = `${PANEL} .burni-time-dial__lit`;
const DOT = `${PANEL} .burni-time-dial__dot`;
const MINUTES = `${PANEL} .burni-time-dial__plain [data-unit="minute"]`;
const TURN = '--burni-clock-turn';
const OUTER = 86;
const INNER = 55;

const DIALOG = '.burni-time-picker__dialog';

const { innerWidth: usualWidth, innerHeight: usualHeight } = window;

beforeEach(async () => {
  await page.viewport(900, 844);
});

afterEach(async () => {
  await page.viewport(usualWidth, usualHeight);
});

const Owner: FC<Partial<TimePickerProps>> = ({ value: initial = '09:30', ...props }) => {
  const [value, setValue] = useState(initial);

  return (
    <TimePicker
      label="Start"
      {...props}
      value={value}
      onValueChange={setValue}
    />
  );
};

const open = async (): Promise<void> => {
  await userEvent.click(one(TRIGGER));

  await expect.poll(() => {
    return styles(PANEL, 'display');
  }).toEqual(['grid']);

  await still(PANEL);
};

const posted = (): string | undefined => {
  return document.querySelector('input')?.value;
};

const send = (type: string, angle: number, reach: number, button = 0): void => {
  const face = one(FACE);
  const {
    left,
    top,
    width,
  } = face.getBoundingClientRect();
  const turn = angle * Math.PI / 180;

  const event = new PointerEvent(type, {
    bubbles: true,
    button,
    buttons: 1,
    pointerType: 'mouse',
    clientX: left + width / 2 + reach * Math.sin(turn),
    clientY: top + width / 2 - reach * Math.cos(turn),
  });

  face.dispatchEvent(event);
};

const press = async (angle: number, reach = OUTER): Promise<void> => {
  send('pointerdown', angle, reach);
  await nextFrame();
  await nextFrame();
};

const release = async (angle: number, reach = OUTER): Promise<void> => {
  send('pointerup', angle, reach);
  await nextFrame();
  await nextFrame();
};

const unit = (): string | null => {
  return one(`${PANEL} [role="slider"]`).getAttribute('aria-label');
};

const turn = (): number => {
  const [written] = styles(FACE, TURN);

  return Number(written);
};

describe('TimePicker', () => {
  it('takes a time that is typed into an empty field', async () => {
    await stage.draw(<Owner value={null} />);
    await userEvent.click(one(`${GROUP} [data-type="hour"]`));
    await userEvent.keyboard('1045');
    await userEvent.keyboard('p');
    await expect.poll(posted).toBe('22:45');
  });

  it('follows a drag between two hours, settles on the nearest, and sweeps on to the minutes', async () => {
    await stage.draw(<Owner />);
    await open();
    await press(270);
    send('pointermove', 312, 80);
    await nextFrame();
    await nextFrame();

    const held = turn();
    const during = unit();

    await expect.poll(posted).toBe('10:30');
    await release(312);

    const moving = one(MINUTES).getAnimations();
    const sweeping = turn();

    await still(FACE);

    const rest = turn();
    const after = unit();

    expect(held).toBeCloseTo(312, 0);
    expect(during).toBe('Hour');
    expect(after).toBe('Minute');
    expect(moving.length).toBeGreaterThan(0);
    expect(sweeping).toBeGreaterThan(180);
    expect(rest).toBe(180);
  });

  it('sets the minutes by their step, and ignores the other button', async () => {
    await stage.draw(<Owner minuteStep={15} />);
    await open();
    await userEvent.click(one(`${PANEL} .burni-time-dial__figure[aria-pressed="false"]`));
    send('pointerdown', 90, OUTER, 2);
    await nextFrame();

    const other = posted();

    await press(100);
    await release(100);
    await expect.poll(posted).toBe('09:15');
    await press(357);
    await release(357);

    expect(other).toBe('09:30');
    await expect.poll(posted).toBe('09:00');
  });

  it('takes the afternoon and midnight from the inner ring, with a shorter hand', async () => {
    await stage.draw(<Owner locale="de-DE" />);
    await open();
    await press(60, INNER);
    await expect.poll(posted).toBe('14:30');
    await still(FACE);

    const [reach] = styles(FACE, '--burni-clock-reach');

    send('pointermove', 60, OUTER);
    await expect.poll(posted).toBe('02:30');
    send('pointermove', 0, INNER);
    await expect.poll(posted).toBe('00:30');
    send('pointermove', 0, OUTER);
    await expect.poll(posted).toBe('12:30');

    expect(reach).toBe('55px');
  });

  it('keeps the time, and stays on the hours, when a barred one is pressed', async () => {
    await stage.draw(<Owner min="08:30" max="11:00" />);
    await open();
    await press(90);
    await release(90);
    await still(FACE);

    const kept = posted();
    const shown = unit();
    const rest = turn() % 360;

    expect(kept).toBe('09:30');
    expect(shown).toBe('Hour');
    expect((rest + 360) % 360).toBe(270);
  });

  it('rests between two numbers with a dot in its circle', async () => {
    await stage.draw(<Owner value="09:32" />);
    await open();

    const before = styles(DOT, 'opacity');

    await userEvent.keyboard('{Enter}');
    await still(FACE);
    await still(DOT);

    const after = styles(DOT, 'opacity');
    const rest = (turn() + 360) % 360;
    const [ink] = styles(`${LIT} span`, 'color');

    expect(before).toEqual(['0']);
    expect(after).toEqual(['1']);
    expect(rest).toBe(192);
    expect(ink).toBe('rgb(255, 255, 255)');
  });

  it('stays in the afternoon while its hour is dragged', async () => {
    await stage.draw(<Owner value="21:30" />);
    await open();
    await press(0);
    await expect.poll(posted).toBe('12:30');
  });

  it('goes round as any clock does on a right-to-left page', async () => {
    await stage.draw(<Material dir="rtl"><Owner /></Material>);
    await open();
    await press(60);
    await expect.poll(posted).toBe('02:30');
  });

  it('stands under the end of its field', async () => {
    await stage.draw(<div style={NARROW}><Owner /></div>);
    await open();

    const field = one(FIELD).getBoundingClientRect();
    const panel = one(PANEL).getBoundingClientRect();

    expect(panel.top - field.bottom).toBe(6);
    expect(panel.right).toBeCloseTo(field.right, 0);
  });
});

describe('TimePicker, on a phone', () => {
  it('opens in the middle of the window, as wide as its dial, and gives the time on Done', async () => {
    await page.viewport(390, 844);
    await stage.draw(<Owner />);
    await userEvent.click(one(TRIGGER));

    await expect.poll(() => {
      return document.activeElement?.getAttribute('role');
    }).toBe('slider');

    await still(DIALOG);

    const {
      top,
      bottom,
      left,
      right,
      width,
    } = one(DIALOG).getBoundingClientRect();
    const face = one(`${DIALOG} .burni-time-dial`).getBoundingClientRect();
    const popups = document.querySelectorAll(PANEL);

    await userEvent.keyboard('{ArrowUp}');

    const held = posted();

    await userEvent.click(one(`${DIALOG} [data-variant="primary"]`));

    await expect.poll(() => {
      return document.activeElement;
    }).toBe(one(TRIGGER));

    const sent = posted();

    expect((top + bottom) / 2).toBeCloseTo(422, 0);
    expect((left + right) / 2).toBeCloseTo(document.documentElement.clientWidth / 2, 0);
    expect(width).toBe(face.width + 40);
    expect(popups).toHaveLength(0);
    expect(held).toBe('09:30');
    expect(sent).toBe('10:30');
  });

  it('opens by its field when it is told not to be modal', async () => {
    await page.viewport(390, 844);
    await stage.draw(<Owner modal={false} />);
    await open();

    const dialogs = document.querySelectorAll(DIALOG);

    expect(dialogs).toHaveLength(0);
  });
});

describe('TimePicker, with no time', () => {
  it('marks neither half of the day, and the half that is pressed', async () => {
    await stage.draw(<Owner value={null} />);
    await open();

    const [am, pm] = styles(`${PANEL} .burni-segmented__option`, 'color');
    const before = document.querySelectorAll(`${PANEL} .burni-segmented__thumb:not([hidden])`);

    await userEvent.click(one(`${PANEL} .burni-segmented__option:nth-of-type(2)`));
    await still(`${PANEL} .burni-segmented__option`);

    const [away, chosen] = styles(`${PANEL} .burni-segmented__option`, 'color');

    const time = posted();

    expect(am).toBe(pm);
    expect(before).toHaveLength(0);
    expect(chosen).not.toBe(away);
    expect(time).toBe('21:00');
  });
});
