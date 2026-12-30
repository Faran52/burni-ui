import {
  cx,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  timerStyles as styles,
} from '@burni-ui/design';
import { useFigureTrade } from '@hooks/useFigureTrade.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { machinePart } from '@utils/propsUtils.ts';
import { normalizeProps } from '@zag-js/react';
import * as timer from '@zag-js/timer';
import { type FC, useId } from 'react';

import { Button } from '../../general/button/Button.tsx';

import { clockOf } from './utils/clockUtils.ts';

export interface TimerProps extends PassthroughProps {
  // Names the time for a screen reader.
  readonly label: string;
  // In milliseconds, above zero. Absent makes it a stopwatch. A new one starts the timer over.
  readonly countdownFrom?: number | undefined;
  readonly autoStart?: boolean | undefined;
  // Fires when a countdown runs out.
  readonly onComplete?: (() => void)
    | undefined;
  readonly startLabel?: string | undefined;
  readonly pauseLabel?: string | undefined;
  readonly resumeLabel?: string | undefined;
  readonly resetLabel?: string | undefined;
  // A screen reader hears this when a countdown runs out, and nothing on the way there.
  readonly completeLabel?: string | undefined;
  readonly className?: string | undefined;
}

// Zag 1.49 drops the part of a tick a pause cuts off, and completes a tick late: keep both small.
const TICK = 100;

const Clock: FC<TimerProps> = ({
  label,
  countdownFrom,
  autoStart = false,
  onComplete,
  startLabel = 'Start',
  pauseLabel = 'Pause',
  resumeLabel = 'Resume',
  resetLabel = 'Reset',
  completeLabel = 'Time is up',
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const countdown = countdownFrom !== undefined;
  const service = useMachine(timer.machine, {
    id,
    ids: { root: elementId },
    countdown,
    startMs: countdownFrom ?? 0,
    interval: TICK,
    autoStart,
    onComplete,
    translations: {
      areaLabel: () => {
        return label;
      },
    },
  });
  const api = timer.connect(service, normalizeProps);
  const idle = !api.running && !api.paused;
  const clock = clockOf(api.time, countdown);
  const complete = countdown && idle && clock.over;
  const idleLabel = api.paused ? resumeLabel : startLabel;
  const word = api.running ? pauseLabel : idleLabel;
  const wordRef = useFigureTrade<HTMLSpanElement>(word);

  // One button for all three, so the focus stays where it was pressed.
  const press = (): void => {
    if (api.running) {
      api.pause();
    }
    else if (api.paused) {
      api.resume();
    }
    else {
      api.reset();
      api.start();
    }
  };

  // Zag's reset leaves a running timer running.
  const startOver = (): void => {
    api.pause();
    api.reset();
  };

  const rootProps = machinePart(api.getRootProps(), cx('burni-timer', className), styles.root);
  const timeProps = machinePart(api.getAreaProps(), 'burni-timer__time', styles.time);
  const controlsProps = machinePart(api.getControlProps(), 'burni-timer__controls', styles.controls);

  return (
    <div {...passthrough(rest)} {...rootProps}>
      <div {...timeProps}>{clock.text}</div>
      <div {...controlsProps}>
        <Button style={styles.action} onClick={press}>
          <span ref={wordRef} {...part('burni-timer__word', styles.word)}>{word}</span>
        </Button>
        <Button variant="ghost" onClick={startOver}>{resetLabel}</Button>
      </div>
      <span role="status" {...part('burni-timer__status', reset.srOnly)}>{complete && completeLabel}</span>
    </div>
  );
};

// Zag 1.49 starts running when its start changes, so a new countdown is a new clock.
export const Timer: FC<TimerProps> = (props) => {
  return <Clock key={props.countdownFrom} {...props} />;
};
