import {
  colorPickerStyles as styles,
  lensPill,
  lensStyles,
  reset,
} from '@burni-ui/design';
import { Lens } from '@internal/index.ts';
import { machinePart } from '@utils/propsUtils.ts';

import { useMaterialTier } from '../../../layout/material/Material.tsx';

import type { PropTypes } from '@zag-js/react';
import type { FC } from 'react';

export interface ColorKnobProps {
  // As the machine gives them, its place and its colour in the style.
  readonly thumb: PropTypes['element'];
  readonly held: boolean;
  readonly label: string;
  readonly valueText: string;
  // Zag centres the knob of the area, and leaves those of the sliders hanging from a corner.
  readonly hanging?: boolean | undefined;
}

const LENS = {
  width: 27,
  height: 22,
};
const PILL = lensPill(LENS);

export const ColorKnob: FC<ColorKnobProps> = ({
  thumb,
  held,
  label,
  valueText,
  hanging = false,
}) => {
  const flat = useMaterialTier() === 'flat';
  const color = String(thumb.style?.background);
  // Left on, the colour would show through the glass as a second knob.
  const placed = {
    ...thumb,
    style: {
      ...thumb.style,
      background: 'none',
    },
  };

  const thumbProps = machinePart(
    placed,
    'burni-color-picker__thumb',
    reset.focusRing,
    lensStyles.control,
    held && lensStyles.controlHeld,
    lensStyles.size(LENS.width, LENS.height, PILL),
    styles.thumb,
    styles.knob(color),
    hanging && styles.sliderThumb,
  );

  return (
    <div
      {...thumbProps}
      aria-label={label}
      aria-valuetext={valueText}
    >
      <Lens
        size={LENS}
        held={held}
        flat={flat}
      />
    </div>
  );
};
