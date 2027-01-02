export type Axis = 'height' | 'width';

export interface MeasureOptions {
  readonly target: string;
  readonly axis?: Axis | undefined;
  readonly props?: readonly string[] | undefined;
  readonly ms?: number | undefined;
}

export interface MeasureFrame {
  readonly t: number;
  readonly size: number;
  readonly state: string | null;
  readonly hidden: boolean;
  readonly values: Readonly<Record<string, string>>;
  readonly running: readonly string[];
}

export interface MeasureEvent {
  readonly t: number;
  readonly kind: string;
  readonly detail: string;
}

export interface MeasureReport {
  readonly startMs: number | null;
  readonly settleMs: number | null;
  readonly from: number;
  readonly to: number;
  readonly maxStep: number;
  readonly reversals: number;
  readonly frames: readonly MeasureFrame[];
  readonly events: readonly MeasureEvent[];
  readonly trace: string;
}

export interface Measurement {
  readonly done: Promise<MeasureReport>;
  readonly stop: () => void;
}

export interface FrameRate {
  readonly visible: boolean;
  readonly fps: number;
}

export interface MotionTools {
  readonly measure: typeof measure;
  readonly frameRate: typeof frameRate;
}

const EVENTS = [
  'transitionrun',
  'transitionend',
  'transitioncancel',
  'animationstart',
  'animationend',
  'animationcancel',
] as const;

const TENTHS = 10;
const MS_PER_SECOND = 1000;
const FRAMES_PER_SECOND = 60;
const FRAME_MS = MS_PER_SECOND / FRAMES_PER_SECOND;

const round = (value: number): number => {
  return Math.round(value * TENTHS) / TENTHS;
};

const HIDDEN_TAB = 'The tab is hidden, so requestAnimationFrame is paused. Restart Storybook, '
  + 'close the tab session and open a new one.';

// Painted state, not layout mid-frame: a sample read inside rAF runs before other rAF work lands.
const afterPaint = (): Promise<void> => {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      setTimeout(resolve, 0);
    });
  });
};

export const frameRate = async (ms = 300): Promise<FrameRate> => {
  let frames = 0;
  const start = performance.now();

  while (performance.now() - start < ms) {
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
      setTimeout(resolve, ms);
    });

    frames += 1;
  }

  const rate = {
    visible: document.visibilityState === 'visible',
    fps: Math.round((frames * MS_PER_SECOND) / ms),
  };

  return rate;
};

const sample = (element: Element, start: number, axis: Axis, props: readonly string[]): MeasureFrame => {
  const style = getComputedStyle(element);

  const entries = props
    .map((prop): [string, string] => {
      const entry: [string, string] = [prop, style.getPropertyValue(prop)];

      return entry;
    });

  const measured: MeasureFrame = {
    // The time the frame was drawn for, which a late reading does not move.
    t: Math.round(Number(document.timeline.currentTime) - start),
    size: round(element.getBoundingClientRect()[axis]),
    state: element.getAttribute('data-state'),
    hidden: element.matches('[hidden], [aria-hidden="true"]'),
    values: Object.fromEntries(entries),
    running: element
      .getAnimations()
      .map((animation) => {
        if (animation instanceof CSSTransition) {
          return animation.transitionProperty;
        }

        return animation instanceof CSSAnimation ? animation.animationName : animation.id;
      }),
  };

  return measured;
};

const summarise = (frames: readonly MeasureFrame[], events: readonly MeasureEvent[]): MeasureReport => {
  const first = frames[0];

  const key = (frame: MeasureFrame): string => {
    return `${String(frame.size)}|${String(frame.hidden)}|${JSON.stringify(frame.values)}`;
  };

  const start = frames
    .findIndex((frame) => {
      return first !== undefined && key(frame) !== key(first);
    });
  const settle = frames
    .findLastIndex((frame, index) => {
      const previous = frames[index - 1];

      return previous !== undefined && key(frame) !== key(previous);
    });
  let maxStep = 0;
  let reversals = 0;
  let direction = 0;

  frames
    .forEach((frame, index) => {
      const previous = frames[index - 1];

      if (previous === undefined) {
        return;
      }

      const step = frame.size - previous.size;

      // Per 60th of a second, or every frame a busy machine drops reads as a jump.
      const drawn = Math.max(1, (frame.t - previous.t) / FRAME_MS);

      maxStep = Math.max(maxStep, Math.abs(step) / drawn);

      if (step !== 0 && direction !== 0 && Math.sign(step) !== direction) {
        reversals += 1;
      }

      direction = step === 0 ? direction : Math.sign(step);
    });

  const framesInMotion = frames
    .slice(Math.max(start - 1, 0), settle + 2);
  const report: MeasureReport = {
    startMs: start === -1 ? null : frames[start]?.t ?? null,
    settleMs: settle === -1 ? null : frames[settle]?.t ?? null,
    from: first?.size ?? 0,
    to: frames.at(-1)?.size ?? 0,
    maxStep: round(maxStep),
    reversals,
    frames,
    events,
    trace: framesInMotion
      .map((frame) => {
        return `${String(frame.t)}:${String(frame.size)}${frame.hidden ? 'H' : ''}`;
      })
      .join(' '),
  };

  return report;
};

export const measure = ({
  target,
  axis = 'height',
  props = ['opacity', 'visibility'],
  ms = 1500,
}: MeasureOptions): Measurement => {
  const element = document.querySelector(target);

  if (document.visibilityState !== 'visible') {
    throw new Error(HIDDEN_TAB);
  }

  if (element === null) {
    throw new Error(`Nothing matches ${target}.`);
  }

  const start = performance.now();
  const frames: MeasureFrame[] = [];
  const events: MeasureEvent[] = [];
  const stopper = new AbortController();

  const log = (kind: string, detail: string): void => {
    events.push({
      t: Math.round(performance.now() - start),
      kind,
      detail,
    });
  };

  const onEvent = (event: Event): void => {
    const detail = event instanceof TransitionEvent ? event.propertyName : '';
    const name = event instanceof AnimationEvent ? event.animationName : detail;

    log(event.type, name);
  };

  const observer = new MutationObserver((records) => {
    records
      .forEach((record) => {
        log('attribute', `${record.attributeName ?? ''}=${element.getAttribute(record.attributeName ?? '') ?? 'null'}`);
      });
  });

  EVENTS
    .forEach((type) => {
      element.addEventListener(type, onEvent);
    });

  observer.observe(element, {
    attributes: true,
    attributeFilter: [
      'hidden',
      'aria-hidden',
      'data-state',
    ],
  });

  const done = (async (): Promise<MeasureReport> => {
    while (!stopper.signal.aborted && performance.now() - start < ms) {
      frames.push(sample(element, start, axis, props));
      await afterPaint();
    }

    observer.disconnect();

    EVENTS
      .forEach((type) => {
        element.removeEventListener(type, onEvent);
      });

    return summarise(frames, events);
  })();

  const measurement = {
    done,
    stop: () => {
      stopper.abort();
    },
  };

  return measurement;
};

declare global {
  interface Window {
    __motion?: MotionTools;
  }
}

export const installMotionTools = (): void => {
  window.__motion = {
    measure,
    frameRate,
  };
};
