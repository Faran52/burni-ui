import type { Time } from '@zag-js/timer';

interface Clock {
  readonly text: string;
  readonly over: boolean;
}

const MINUTE = 60;
const HOUR = 3600;
const DAY = 86_400;

const pad = (value: number): string => {
  return String(value).padStart(2, '0');
};

// A countdown is in a second until it is spent, so it reaches 00:00 as it runs out.
export const clockOf = (time: Time, countdown: boolean): Clock => {
  const begun = countdown && time.milliseconds > 0 ? 1 : 0;
  const total = time.days * DAY + time.hours * HOUR + time.minutes * MINUTE + time.seconds + begun;
  const hours = Math.floor(total / HOUR);
  const minutes = Math.floor(total % HOUR / MINUTE);
  const short = `${pad(minutes)}:${pad(total % MINUTE)}`;

  const clock: Clock = {
    text: hours > 0 ? `${String(hours)}:${short}` : short,
    over: total === 0,
  };

  return clock;
};
