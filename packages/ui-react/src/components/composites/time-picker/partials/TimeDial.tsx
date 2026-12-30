import {
  dataAttr,
  part,
  reset,
  type StyleProp,
  timePickerStyles as styles,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { START } from '@primitives/date-input/utils/partsUtils.ts';
import { SegmentedControl } from '@primitives/segmented-control/SegmentedControl.tsx';
import { machinePart } from '@utils/propsUtils.ts';
import * as angleSlider from '@zag-js/angle-slider';
import { normalizeProps } from '@zag-js/react';
import {
  clamp,
  omit,
  upperFirst,
} from 'es-toolkit';
import {
  type FC,
  type KeyboardEvent,
  type Ref,
  useId,
  useRef,
  useState,
} from 'react';

import { useHand } from '../hooks/useHand.ts';
import {
  type ClockLimits,
  type ClockUnit,
  countAt,
  isBarred,
  marksOf,
  placeOf,
  spokenAt,
  stepped,
  timeAt,
  withCount,
  wordsAt,
} from '../utils/clockUtils.ts';

import { ClockFace } from './ClockFace.tsx';

export interface TimeDialProps {
  // Minutes since midnight. Null is no time yet.
  readonly minutes: number | null;
  readonly onMinutesChange: (minutes: number) => void;
  readonly limits: ClockLimits;
  readonly step?: number | undefined;
  readonly locale: string;
  // Said in place of the time while there is none.
  readonly emptyLabel: string;
  readonly faceRef?: Ref<HTMLDivElement>;
  readonly style?: StyleProp;
}

const STEPS: Readonly<Record<string, number>> = {
  ArrowUp: 1,
  ArrowRight: 1,
  ArrowDown: -1,
  ArrowLeft: -1,
  PageUp: 5,
  PageDown: -5,
  Home: -Infinity,
  End: Infinity,
};
const LAST: Readonly<Record<ClockUnit, number>> = {
  hour: 23,
  minute: 59,
};
const HALVES = ['am', 'pm'] as const;
const UNITS = ['hour', 'minute'] as const;
// Halfway between the two rings, where 1 is the edge.
const BETWEEN = 0.66;
// The minutes from one number to the next.
const MARKED = 5;

export const TimeDial: FC<TimeDialProps> = ({
  minutes,
  onMinutesChange,
  limits,
  step = 5,
  locale,
  emptyLabel,
  faceRef,
  style,
}) => {
  const id = useId();
  const [unit, setUnit] = useState<ClockUnit>('hour');
  const landedRef = useRef(false);
  const { from, to } = limits;
  const at = minutes ?? clamp(START, from, to);
  const {
    hour,
    minute,
    separator,
    period,
    periodFirst,
  } = wordsAt(locale, at);
  const figures = { hour, minute };
  const halved = period !== undefined;
  const { angle, inner } = placeOf(unit, at, halved);
  const names = new Intl.DisplayNames(locale, { type: 'dateTimeField' });
  const count = countAt(unit, at);

  const nameOf = (kind: ClockUnit | 'dayPeriod'): string => {
    const name = String(names.of(kind));

    return upperFirst(name);
  };

  const choose = (next: number): void => {
    const allowed = clamp(next, from, to);

    onMinutesChange(allowed);
  };

  const service = useMachine(angleSlider.machine, {
    id,
    dir: 'ltr',
    value: angle,
    onValueChangeEnd: () => {
      if (landedRef.current) {
        setUnit('minute');
      }
    },
  });
  const api = angleSlider.connect(service, normalizeProps);
  const { dragging } = api;
  const {
    turn,
    following,
    onPointerDownCapture,
  } = useHand({
    dragging,
    angle,
    onPoint: ({ angle: held, reach }) => {
      const place = {
        angle: held,
        inner: reach < BETWEEN,
      };
      const next = timeAt(unit, place, {
        at,
        halved,
        step,
      });
      const barred = isBarred(unit, next, limits);

      landedRef.current = !barred;

      if (!barred) {
        choose(next);
      }
    },
  });

  const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    const by = STEPS[event.key];

    if (by !== undefined) {
      event.preventDefault();

      const next = stepped(unit, at, by, limits);

      choose(next);
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      choose(at);
      setUnit('minute');
    }
  };

  const faces = {
    hour: marksOf('hour', {
      locale,
      at,
      halved,
      limits,
    }),
    minute: marksOf('minute', {
      locale,
      at,
      halved,
      limits,
    }),
  };
  const half = countAt('half', at);
  const otherHalf = withCount('half', at, 1 - half);
  const oneHalf = isBarred('half', otherHalf, limits);
  const empty = minutes === null;
  // None is chosen before the time is, unless the limits leave only one.
  const unchosen = empty && !oneHalf;
  const ownHalf = half === 0 ? 'am' : 'pm';
  const unset = empty ? `, ${emptyLabel}` : '';

  const faceProps = machinePart(
    api.getControlProps(),
    'burni-time-dial__face',
    styles.face,
    styles.turned(turn),
    inner && styles.faceInner,
    dragging && styles.held,
    following && styles.following,
  );
  // Zag 1.49 turns the thumb, stops its keys short of a full turn, and has them know neither ring nor limits.
  const ownThumb = omit(api.getThumbProps(), [
    'style',
    'onKeyDown',
    'aria-labelledby',
  ]);
  const thumbProps = machinePart(
    {
      ...ownThumb,
      onKeyDown,
    },
    'burni-time-dial__slider',
    reset.focusRing,
    styles.slider,
  );

  const halves = halved && (
    <SegmentedControl
      options={HALVES
        .map((value, index) => {
          const time = withCount('half', 0, index);

          const option = {
            value,
            label: String(wordsAt(locale, time).period),
          };

          return option;
        })}
      value={unchosen ? null : ownHalf}
      onValueChange={(value) => {
        const next = withCount('half', at, HALVES.indexOf(value));

        choose(next);
      }}
      label={nameOf('dayPeriod')}
      disabled={oneHalf}
    />
  );

  return (
    // A clock goes round the same way on a right-to-left page.
    <div {...part('burni-time-dial', styles.dial, style)} dir="ltr">
      <div {...part('burni-time-dial__head', styles.head)}>
        {periodFirst && halves}
        <div {...part('burni-time-dial__time', styles.time, empty && styles.timeEmpty)}>
          {UNITS
            .map((kind) => {
              const figureProps = part(
                'burni-time-dial__figure',
                reset.bareButton,
                reset.focusRing,
                styles.figure,
                kind === unit && styles.figureSet,
              );

              return (
                <button
                  key={kind}
                  type="button"
                  {...figureProps}
                  aria-label={`${nameOf(kind)} ${figures[kind]}${unset}`}
                  aria-pressed={kind === unit}
                  onClick={() => {
                    setUnit(kind);
                  }}
                >
                  {figures[kind]}
                </button>
              );
            })}
          <span {...part('burni-time-dial__separator', styles.separator)} aria-hidden="true">{separator}</span>
        </div>
        {!periodFirst && halves}
      </div>
      <div {...faceProps} onPointerDownCapture={onPointerDownCapture}>
        <div {...part('burni-time-dial__plain', styles.plain)} aria-hidden="true">
          <ClockFace faces={faces} unit={unit} />
        </div>
        <div {...part('burni-time-dial__hand', styles.hand, empty && styles.handEmpty)} />
        <div {...part('burni-time-dial__lit', styles.lit, empty && styles.handEmpty)} aria-hidden="true">
          <ClockFace
            faces={faces}
            unit={unit}
            lit
          />
        </div>
        <div
          {...part('burni-time-dial__dot', styles.dot)}
          data-shown={dataAttr(!dragging && unit === 'minute' && count % MARKED !== 0)}
        />
        <div
          {...thumbProps}
          ref={faceRef}
          aria-label={nameOf(unit)}
          aria-valuemin={0}
          aria-valuemax={LAST[unit]}
          aria-valuenow={count}
          aria-valuetext={empty ? emptyLabel : spokenAt(locale, unit, at)}
        />
      </div>
    </div>
  );
};
