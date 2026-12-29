import {
  Button,
  ImageCropper,
  type ImageCropperHandle,
} from '@burni-ui/react';
import {
  type CSSProperties,
  type FC,
  useRef,
  useState,
} from 'react';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const DRAWING = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600">
  <linearGradient id="sky" x2="0" y2="1">
    <stop stop-color="#2b4c7e"/>
    <stop offset="1" stop-color="#f2b880"/>
  </linearGradient>
  <rect width="960" height="600" fill="url(#sky)"/>
  <circle cx="640" cy="300" r="70" fill="#ffe9c4"/>
  <path d="M0 430 220 230 400 400 560 280 960 480V600H0Z" fill="#3d5a6c"/>
  <path d="M0 520 300 420 620 530 960 440V600H0Z" fill="#1f3540"/>
</svg>`;

const PICTURE = `data:image/svg+xml,${encodeURIComponent(DRAWING)}`;

const SQUARE = 160;

const column: CSSProperties = {
  display: 'grid',
  gap: 16,
  justifyItems: 'start',
};

const round: CSSProperties = { borderRadius: '50%' };

const Avatar: FC = () => {
  const cropperRef = useRef<ImageCropperHandle>(null);
  const [cut, setCut] = useState<string>();

  const save = async (): Promise<void> => {
    const file = await cropperRef.current?.getCroppedImage({
      maxSize: {
        width: SQUARE,
        height: SQUARE,
      },
    });

    if (file) {
      setCut(URL.createObjectURL(file));
    }
  };

  return (
    <div style={column}>
      <ImageCropper
        ref={cropperRef}
        label="Profile picture"
        src={PICTURE}
        cropShape="circle"
      />
      <Button
        onClick={() => {
          void save();
        }}
      >
        Save
      </Button>
      {cut !== undefined && (
        <img
          src={cut}
          alt="What was saved"
          width={SQUARE}
          height={SQUARE}
          style={round}
        />
      )}
    </div>
  );
};

const meta = {
  title: 'Composites/ImageCropper',
  component: ImageCropper,
  tags: ['autodocs'],

  args: {
    label: 'Cover picture',
    src: PICTURE,
    cropShape: 'rectangle',
    minZoom: 1,
    maxZoom: 5,
    onCropChange: fn(),
  },

  argTypes: {
    label: { control: 'text' },
    src: { control: 'text' },
    crossOrigin: {
      control: 'inline-radio',
      options: [
        undefined,
        'anonymous',
        'use-credentials',
      ],
      description: 'Needed to get the crop out of a picture from another site, which has to allow it.',
    },
    cropShape: {
      control: 'inline-radio',
      options: ['rectangle', 'circle'],
    },
    aspectRatio: {
      control: 'number',
      description: 'Width over height. Unset, the crop takes any shape.',
    },
    minZoom: { control: 'number' },
    maxZoom: { control: 'number' },
    cropLabel: { control: 'text' },
    cropInstructions: { control: 'text' },
    zoomLabel: { control: 'text' },
    cropValueLabel: { table: { disable: true } },
    onCropChange: { table: { disable: true } },
    ref: { table: { disable: true } },
  },
} satisfies Meta<typeof ImageCropper>;

export default meta;

export const Playground: Story = {};

export const FixedShape: Story = {
  args: { aspectRatio: 1.5 },
};

export const RoundAvatar: Story = {
  render: () => {
    return <Avatar />;
  },
};
