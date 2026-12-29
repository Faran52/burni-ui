import { TimePicker, type TimePickerProps } from '@burni-ui/react';
import { type FC, useState } from 'react';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const NARROW = { width: '240px' };

const FIELD = '.burni-time-picker .burni-field__shell';
const GROUP = '.burni-date-input';
const TRIGGER = '.burni-time-picker__trigger';
const PANEL = '.burni-time-picker__panel';
const COLUMN = `${PANEL} .burni-time-columns__column`;
const LIST = `${PANEL} .burni-time-columns__list`;
const ROW = `${PANEL} .burni-time-columns__row`;
const CHOSEN = `${ROW}[aria-selected="true"]`;
const OTHER = `${ROW}[aria-selected="false"]`;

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

const middle = (element: HTMLElement): number => {
  const { top, bottom } = element.getBoundingClientRect();

  return (top + bottom) / 2;
};

describe('TimePicker', () => {
  it.each([
    '09:30',
    '00:00',
    '23:55',
  ])('opens with each part of %s in the middle of its column', async (value) => {
    await stage.draw(<Owner value={value} />);
    await open();

    const line = middle(one(PANEL));

    await expect.poll(() => {
      return all(CHOSEN)
        .map((row) => {
          return Math.round(middle(row) - line);
        });
    }).toEqual([
      0,
      0,
      0,
    ]);
  });

  it('is centred again when it opens on another time', async () => {
    await stage.draw(<Owner locale="de-DE" />);
    await open();
    await userEvent.keyboard('{Escape}');

    await expect.poll(() => {
      return styles(PANEL, 'display');
    }).toEqual(['none']);

    await userEvent.click(one(`${GROUP} [data-type="hour"]`));
    await userEvent.keyboard('21');
    await expect.poll(posted).toBe('21:30');
    await userEvent.keyboard('45');
    await expect.poll(posted).toBe('21:45');

    await open();

    const line = middle(one(PANEL));

    await expect.poll(() => {
      return all(CHOSEN)
        .map((row) => {
          return Math.round(middle(row) - line);
        });
    }).toEqual([0, 0]);
  });

  it('takes a time that is typed into an empty field', async () => {
    await stage.draw(<Owner value={null} />);
    await userEvent.click(one(`${GROUP} [data-type="hour"]`));
    await userEvent.keyboard('1045');
    await userEvent.keyboard('p');
    await expect.poll(posted).toBe('22:45');
  });

  it('draws the chosen rows as capsules in the accent, in columns of one width', async () => {
    await stage.draw(<Owner />);
    await open();

    const [chosen] = styles(CHOSEN, 'background-color');
    const [plain] = styles(OTHER, 'background-color');
    const [ink] = styles(CHOSEN, 'color');
    const [round] = styles(CHOSEN, 'border-radius');
    const [square] = styles(OTHER, 'border-radius');
    const uneven = styles(ROW, 'height')
      .filter((height) => {
        return height !== '28px';
      });
    const widths = styles(COLUMN, 'width');
    const [mask] = styles(LIST, 'mask-image');

    expect(plain).toBe('rgba(0, 0, 0, 0)');
    expect(chosen).not.toBe(plain);
    expect(ink).toBe('rgb(255, 255, 255)');
    expect(round).toBe('999px');
    expect(square).toBe('8px');
    expect(uneven).toEqual([]);

    expect(widths).toEqual([
      '48px',
      '48px',
      '48px',
    ]);

    expect(mask).toContain('linear-gradient');
  });

  it('brings a row the arrow keys reach clear of the fade, and rings its column', async () => {
    await stage.draw(<Owner locale="de-DE" />);
    await open();

    const calm = styles(COLUMN, 'outline-style');

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');

    await expect.poll(posted).toBe('15:30');

    const list = one(LIST).getBoundingClientRect();
    const row = one(CHOSEN).getBoundingClientRect();
    const ringed = styles(COLUMN, 'outline-style');

    expect(calm).toEqual(['none', 'none']);
    expect(ringed).toEqual(['solid', 'none']);
    expect(list.bottom - row.bottom).toBeCloseTo(24, 0);
  });

  it('leaves the rows where they are under a pointer that picks one', async () => {
    await stage.draw(<Owner />);
    await open();

    const { scrollTop } = one(LIST);

    await userEvent.click(one(`${LIST} [data-value="10"]`));

    await expect.poll(posted).toBe('10:30');

    expect(one(LIST).scrollTop).toBe(scrollTop);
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
