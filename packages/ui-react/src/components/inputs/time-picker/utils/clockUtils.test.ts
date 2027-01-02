import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  type ClockLimits,
  isBarred,
  marksOf,
  placeOf,
  stepped,
  timeAt,
  WHOLE_DAY,
  wordsAt,
} from './clockUtils.ts';

const clock = (text: string): number => {
  const [hour, minute] = text
    .split(':')
    .map(Number);

  return Number(hour) * 60 + Number(minute);
};

const between = (from: string, to: string): ClockLimits => {
  const limits: ClockLimits = {
    from: clock(from),
    to: clock(to),
  };

  return limits;
};

describe('wordsAt', () => {
  it.each([
    {
      locale: 'en-US',
      period: 'AM',
      separator: ':',
      periodFirst: false,
    },
    {
      locale: 'ko-KR',
      period: '오전',
      separator: ':',
      periodFirst: true,
    },
    {
      locale: 'fr-CA',
      period: undefined,
      separator: 'h',
      periodFirst: false,
    },
    {
      locale: 'da-DK',
      period: undefined,
      separator: '.',
      periodFirst: false,
    },
  ])('reads a time as $locale writes it', ({ locale, ...rest }) => {
    const minutes = clock('10:05');
    const words = wordsAt(locale, minutes);

    expect(words).toEqual({
      hour: '10',
      minute: '05',
      ...rest,
    });
  });
});

describe('placeOf and timeAt', () => {
  it.each([
    {
      time: '12:00',
      halved: false,
      angle: 0,
      inner: false,
    },
    {
      time: '00:00',
      halved: false,
      angle: 0,
      inner: true,
    },
    {
      time: '03:00',
      halved: false,
      angle: 90,
      inner: false,
    },
    {
      time: '18:00',
      halved: false,
      angle: 180,
      inner: true,
    },
    {
      time: '00:00',
      halved: true,
      angle: 0,
      inner: false,
    },
    {
      time: '12:00',
      halved: true,
      angle: 0,
      inner: false,
    },
    {
      time: '21:00',
      halved: true,
      angle: 270,
      inner: false,
    },
  ])('has the hour of $time at $angle degrees, halves of the day: $halved', ({
    time,
    halved,
    angle,
    inner,
  }) => {
    const at = clock(time);
    const place = placeOf('hour', at, halved);

    const back = timeAt('hour', place, {
      at,
      halved,
      step: 5,
    });

    expect(place).toEqual({
      angle,
      inner,
    });

    expect(back).toBe(at);
  });

  it('has the minutes on one ring, a third of the way round for a third of an hour', () => {
    const minutes = clock('18:20');
    const place = placeOf('minute', minutes, false);

    expect(place).toEqual({
      angle: 120,
      inner: false,
    });
  });

  it.each([
    {
      angle: 94,
      step: 1,
      time: '09:16',
    },
    {
      angle: 94,
      step: 15,
      time: '09:15',
    },
    {
      angle: 200,
      step: 15,
      time: '09:30',
    },
    {
      angle: 330,
      step: 5,
      time: '09:55',
    },
    {
      angle: 358,
      step: 5,
      time: '09:00',
    },
  ])('takes $angle degrees to the nearest stop of $step minutes, in the same hour', ({
    angle,
    step,
    time,
  }) => {
    const at = clock('09:40');
    const place = {
      angle,
      inner: false,
    };

    const minutes = timeAt('minute', place, {
      at,
      halved: true,
      step,
    });

    const expected = clock(time);

    expect(minutes).toBe(expected);
  });

  it('keeps the half of the day the time is in', () => {
    const at = clock('12:20');
    const place = {
      angle: 92,
      inner: false,
    };

    const minutes = timeAt('hour', place, {
      at,
      halved: true,
      step: 5,
    });

    const expected = clock('15:20');

    expect(minutes).toBe(expected);
  });
});

describe('isBarred', () => {
  it.each([
    {
      time: '08:00',
      barred: true,
    },
    {
      time: '09:00',
      barred: false,
    },
    {
      time: '17:00',
      barred: false,
    },
    {
      time: '18:00',
      barred: true,
    },
  ])('of the hours from 9:00 to 17:00, bars the one of $time: $barred', ({ time, barred }) => {
    const limits = between('09:00', '17:00');
    const minutes = clock(time);
    const hour = isBarred('hour', minutes, limits);

    expect(hour).toBe(barred);
  });

  it('lets an hour be taken for its last minute', () => {
    const limits = between('08:59', '17:00');
    const minutes = clock('08:00');
    const barred = isBarred('hour', minutes, limits);

    expect(barred).toBe(false);
  });
});

describe('stepped', () => {
  it.each([
    {
      from: '23:30',
      unit: 'hour',
      by: 1,
      to: '00:30',
    },
    {
      from: '09:59',
      unit: 'minute',
      by: 1,
      to: '09:00',
    },
    {
      from: '09:20',
      unit: 'minute',
      by: Infinity,
      to: '09:59',
    },
  ] as const)('steps the $unit of $from by $by to $to', ({
    from,
    unit,
    by,
    to,
  }) => {
    const at = clock(from);
    const next = stepped(unit, at, by, WHOLE_DAY);
    const expected = clock(to);

    expect(next).toBe(expected);
  });

  it('stays at the last hour of its limits, with no way round', () => {
    const at = clock('22:30');
    const limits = between('01:30', '22:59');
    const next = stepped('hour', at, 1, limits);

    expect(next).toBe(at);
  });
});

describe('marksOf', () => {
  it('has the hours of the afternoon from noon on', () => {
    const at = clock('12:00');
    const marks = marksOf('hour', {
      locale: 'en-US',
      at,
      halved: true,
      limits: between('12:00', '13:30'),
    });
    const open = marks
      .filter(({ barred }) => {
        return !barred;
      })
      .map(({ label }) => {
        return label;
      });

    expect(open).toEqual(['12', '1']);
  });
});
