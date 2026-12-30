import { bendGlass } from '@burni-ui/design';
import {
  SegmentedControl,
  Slider,
  Switch,
} from '@burni-ui/react';
import {
  type FC,
  useEffect,
  useRef,
  useState,
} from 'react';

import { change, useSetting } from '../utils/settingsUtils.ts';

const PERCENT = 100;
const LAST_HUE = 359;
// Where Ember stands.
const EMBER = 45;

const THEMES = [
  {
    value: 'dark',
    label: 'Dark',
  },
  {
    value: 'light',
    label: 'Light',
  },
] as const;

const TIERS = [
  {
    value: 'chrome',
    label: 'Glass',
  },
  {
    value: 'flat',
    label: 'Flat',
  },
] as const;

const SLIDERS = (
  <svg
    aria-hidden="true"
    viewBox="0 0 20 20"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
  >
    <path d="M3 6h7M14.5 6H17M3 14h2.5M10 14h7" />
    <circle
      cx="12.25"
      cy="6"
      r="2.25"
    />
    <circle
      cx="7.75"
      cy="14"
      r="2.25"
    />
  </svg>
);

const Clearness: FC = () => {
  const clear = useSetting('clear');
  const flat = useSetting('tier') === 'flat';

  return (
    <div className="setting">
      <span aria-hidden="true">Clear</span>
      <Slider
        label="Clearness"
        value={Math.round(clear * PERCENT)}
        disabled={flat}
        onValueChange={(value) => {
          change({ clear: value / PERCENT });
        }}
      />
    </div>
  );
};

const Accent: FC = () => {
  const hue = useSetting('hue');

  return (
    <div className="setting setting-accent">
      <span aria-hidden="true">Accent</span>
      <Slider
        label="Accent"
        value={hue ?? EMBER}
        max={LAST_HUE}
        onValueChange={(value) => {
          change({ hue: value === EMBER ? null : value });
        }}
      />
    </div>
  );
};

// Apart from the page, so moving a slider draws the slider again and nothing else.
export const Settings: FC = () => {
  const theme = useSetting('theme');
  const tier = useSetting('tier');
  const refraction = useSetting('refraction');
  const [open, setOpen] = useState(false);
  const barRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const toggle = () => {
    setOpen(!open);
  };

  useEffect(() => {
    if (!open) {
      return;
    }

    const close = ({ key }: KeyboardEvent) => {
      if (key === 'Escape' && barRef.current?.contains(document.activeElement) === true) {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', close);

    return () => {
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const bends = refraction && tier === 'chrome';

  useEffect(() => {
    return bends && barRef.current !== null ? bendGlass(barRef.current) : undefined;
  }, [bends]);

  return (
    <section
      ref={barRef}
      className="settings"
      aria-label="Settings"
      data-open={open}
      data-tier={tier}
    >
      <div className="settings-fold" inert={!open}>
        <div className="settings-row">
          <SegmentedControl
            label="Material"
            options={TIERS}
            value={tier}
            onValueChange={(next) => {
              change({ tier: next });
            }}
          />
          <Clearness />
          <Switch
            label="Refraction"
            checked={refraction}
            disabled={tier === 'flat'}
            onCheckedChange={(on) => {
              change({ refraction: on });
            }}
          />
          <Accent />
          <SegmentedControl
            label="Theme"
            options={THEMES}
            value={theme}
            onValueChange={(next) => {
              change({ theme: next });
            }}
          />
        </div>
      </div>
      <button
        ref={buttonRef}
        type="button"
        className="settings-button"
        aria-label="Settings"
        aria-expanded={open}
        onClick={toggle}
      >
        {SLIDERS}
      </button>
    </section>
  );
};
