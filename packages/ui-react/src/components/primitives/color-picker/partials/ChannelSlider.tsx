import { colorPickerStyles as styles } from '@burni-ui/design';
import { machinePart } from '@utils/propsUtils.ts';

import { ColorKnob } from './ColorKnob.tsx';

import type { Api } from '@zag-js/color-picker';
import type { PropTypes } from '@zag-js/react';
import type { FC } from 'react';

export interface ChannelSliderProps {
  readonly api: Api<PropTypes>;
  readonly channel: 'hue' | 'alpha';
  readonly label: string;
  readonly valueText: string;
  readonly held: boolean;
}

export const ChannelSlider: FC<ChannelSliderProps> = ({
  api,
  channel,
  label,
  valueText,
  held,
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
  return (
    <div {...sliderProps}>
      <div {...trackProps} />
      <ColorKnob
        thumb={api.getChannelSliderThumbProps({ channel })}
        held={held}
        label={label}
        valueText={valueText}
        hanging
      />
    </div>
  );
};
