import { colorPickerStyles as styles, reset } from '@burni-ui/design';
import { machinePart } from '@utils/propsUtils.ts';

import type { Api } from '@zag-js/color-picker';
import type { PropTypes } from '@zag-js/react';
import type { FC } from 'react';

export interface ChannelSliderProps {
  readonly api: Api<PropTypes>;
  readonly channel: 'hue' | 'alpha';
  readonly label: string;
  readonly valueText: string;
}

export const ChannelSlider: FC<ChannelSliderProps> = ({
  api,
  channel,
  label,
  valueText,
}) => {
  const sliderProps = machinePart(
    api.getChannelSliderProps({ channel }),
    'burni-color-picker__slider',
    styles.slider,
    channel === 'alpha' && styles.sliderChecked,
  );
  const trackProps = machinePart(
    api.getChannelSliderTrackProps({ channel }),
    'burni-color-picker__track',
    styles.sliderTrack,
  );
  const thumbProps = machinePart(
    api.getChannelSliderThumbProps({ channel }),
    'burni-color-picker__thumb',
    reset.focusRing,
    styles.thumb,
    styles.sliderThumb,
  );

  return (
    <div {...sliderProps}>
      <div {...trackProps} />
      <div
        {...thumbProps}
        aria-label={label}
        aria-valuetext={valueText}
      />
    </div>
  );
};
