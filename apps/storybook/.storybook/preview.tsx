import { Material } from '@linteljs/design-react';
import { useEffect } from 'react';

import { installMotionTools } from '../src/utils/measureUtils.ts';

import type { Direction, MaterialTier } from '@linteljs/design-react';
import type { Preview } from '@storybook/react-vite';
import type { FC, ReactNode } from 'react';

import './preview.css';

interface FrameProps {
  readonly tier: MaterialTier;
  readonly direction: Direction;
  readonly children: ReactNode;
}

installMotionTools();

const toTier = (value: unknown): MaterialTier => {
  return value === 'flat' ? 'flat' : 'chrome';
};

const toDirection = (value: unknown): Direction => {
  return value === 'rtl' ? 'rtl' : 'ltr';
};

const Frame: FC<FrameProps> = ({
  tier,
  direction,
  children,
}) => {
  // StyleX emits `html[dir="rtl"]` selectors, so the flip has to reach the document element.
  useEffect(() => {
    document.documentElement.dir = direction;
  }, [direction]);

  return <Material tier={tier} dir={direction}>{children}</Material>;
};

const preview: Preview = {
  globalTypes: {
    tier: {
      description: 'Material tier: chrome is glass and shadow, flat is ink on paper.',
      toolbar: {
        title: 'Tier',
        icon: 'contrast',
        items: [
          {
            value: 'chrome',
            title: 'Chrome',
          },
          {
            value: 'flat',
            title: 'Flat',
          },
        ],
        dynamicTitle: true,
      },
    },
    direction: {
      description: 'Writing direction, which the kit expresses through logical properties.',
      toolbar: {
        title: 'Direction',
        icon: 'transfer',
        items: [
          {
            value: 'ltr',
            title: 'LTR',
          },
          {
            value: 'rtl',
            title: 'RTL',
          },
        ],
        dynamicTitle: true,
      },
    },
  },

  initialGlobals: {
    tier: 'chrome',
    direction: 'ltr',
  },

  decorators: [
    (Story, context) => {
      return (
        <Frame
          tier={toTier(context.globals.tier)}
          direction={toDirection(context.globals.direction)}
        >
          <Story />
        </Frame>
      );
    },
  ],

  parameters: {
    controls: { expanded: true },
    options: {
      storySort: {
        order: ['Primitives', 'Composites'],
      },
    },
  },
};

export default preview;
