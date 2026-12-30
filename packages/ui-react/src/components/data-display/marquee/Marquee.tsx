import {
  cx,
  marqueeMarker as marker,
  marqueeStyles as styles,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as marquee from '@zag-js/marquee';
import { normalizeProps } from '@zag-js/react';
import { range } from 'es-toolkit';
import {
  type FC,
  type FocusEvent,
  type ReactNode,
  useId,
} from 'react';

import { useDirection } from '../../layout/material/Material.tsx';

import type { Props as MachineProps } from '@zag-js/marquee';

export interface MarqueeItem {
  readonly id: string;
  readonly content: ReactNode;
}

// `speed` is in pixels a second, `spacing` a CSS length, and `paused` stops it until it is unset.
export interface MarqueeProps extends PassthroughProps, Pick<MachineProps, 'speed' | 'spacing' | 'paused'> {
  readonly items: readonly MarqueeItem[];
  readonly label: string;
  // The edge the items move towards.
  readonly side?: 'start' | 'end' | undefined;
  readonly className?: string | undefined;
}

// Half of `--motion-rise`: braking evenly, the row covers half of what it would have at full speed.
const COAST_SECONDS = 0.21;

// Chromium leaves a link that is only partly in view where it is.
const showWhole = ({ target }: FocusEvent): void => {
  if (target.matches(':focus-visible')) {
    target.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
    });
  }
};

export const Marquee: FC<MarqueeProps> = ({
  items,
  label,
  side = 'start',
  speed = 50,
  spacing = '1rem',
  paused,
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const service = useMachine(marquee.machine, {
    id,
    ids: { root: elementId },
    translations: { root: label },
    side,
    speed,
    spacing,
    paused,
  });
  const api = marquee.connect(service, normalizeProps);

  const forward = (side === 'start') === (useDirection() === 'ltr') ? -1 : 1;
  const coast = `${String(forward * speed * COAST_SECONDS)}px`;

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-marquee', className),
    marker,
    styles.root,
    styles.coast(api.paused ? coast : '0px', coast),
  );
  const viewportProps = machinePart(api.getViewportProps(), 'burni-marquee__viewport', styles.viewport);
  const itemProps = machinePart(api.getItemProps(), 'burni-marquee__item', styles.item);

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      <div {...viewportProps} onFocus={showWhole}>
        {range(api.contentCount)
          .map((index) => {
            const copy = index > 0;
            const contentProps = machinePart(
              api.getContentProps({ index }),
              'burni-marquee__content',
              styles.content,
              copy && styles.copy,
              api.paused && styles.paused,
            );

            return (
              <div
                key={index}
                inert={copy}
                {...contentProps}
              >
                {items
                  .map((item) => {
                    return (
                      <div key={item.id} {...itemProps}>{item.content}</div>
                    );
                  })}
              </div>
            );
          })}
      </div>
    </div>
  );
};
