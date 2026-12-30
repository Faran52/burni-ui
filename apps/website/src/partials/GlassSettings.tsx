import {
  Popover,
  Slider,
  Switch,
} from '@burni-ui/react';

import { setGlass, useGlass } from '../utils/glassUtils.ts';

import type { FC } from 'react';

const PERCENT = 100;

export const GlassSettings: FC = () => {
  const { clear, refraction } = useGlass();

  return (
    <Popover
      trigger="Glass"
      variant="ghost"
      title="Glass"
    >
      <div className="glass-settings">
        <div className="glass-clear">
          <span>Tinted</span>
          <Slider
            label="Clearness"
            value={clear * PERCENT}
            onValueChange={(value) => {
              setGlass({ clear: value / PERCENT });
            }}
          />
          <span>Clear</span>
        </div>
        <Switch
          label="Refraction"
          hint="In Chrome and Edge"
          checked={refraction}
          onCheckedChange={(on) => {
            setGlass({ refraction: on });
          }}
        />
      </div>
    </Popover>
  );
};
