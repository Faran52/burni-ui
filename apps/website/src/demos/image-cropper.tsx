import {
  Button,
  type ImageCrop,
  ImageCropper,
  type ImageCropperHandle,
  Stack,
} from '@burni-ui/react';
import { useRef, useState } from 'react';

const DRAWING = `
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="450">
  <linearGradient id="sky" x2="0" y2="1">
    <stop stop-color="#2b4c7e"/>
    <stop offset="1" stop-color="#f2b880"/>
  </linearGradient>
  <rect width="720" height="450" fill="url(#sky)"/>
  <circle cx="480" cy="225" r="52" fill="#ffe9c4"/>
  <path d="M0 322 165 172 300 300 420 210 720 360V450H0Z" fill="#3d5a6c"/>
  <path d="M0 390 225 315 465 398 720 330V450H0Z" fill="#1f3540"/>
</svg>`;

const PICTURE = `data:image/svg+xml,${encodeURIComponent(DRAWING)}`;
const WIDESCREEN = 1.5;
const AVATAR = 96;
const round = { borderRadius: '50%' };

// The place and size are in pixels of the picture itself, however large it is drawn.
export const Basic = () => {
  const [crop, setCrop] = useState<ImageCrop>();

  return (
    <Stack>
      <ImageCropper
        label="Photo"
        src={PICTURE}
        onCropChange={setCrop}
      />
      {crop && (
        <span>
          {`${String(crop.width)} × ${String(crop.height)} at ${String(crop.x)}, ${String(crop.y)}`}
        </span>
      )}
    </Stack>
  );
};

// With an aspect ratio, the crop keeps its shape as it is resized.
export const AspectRatio = () => {
  return (
    <ImageCropper
      label="Cover"
      src={PICTURE}
      aspectRatio={WIDESCREEN}
    />
  );
};

// getCroppedImage hands out the crop as a file. A round crop gives the square around it.
export const Avatar = () => {
  const cropperRef = useRef<ImageCropperHandle>(null);
  const [saved, setSaved] = useState<string>();

  const save = async (): Promise<void> => {
    const file = await cropperRef.current?.getCroppedImage({
      maxSize: {
        width: AVATAR,
        height: AVATAR,
      },
    });

    if (file) {
      setSaved(URL.createObjectURL(file));
    }
  };

  return (
    <Stack>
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
      {saved !== undefined && (
        <img
          src={saved}
          alt="Saved crop"
          width={AVATAR}
          height={AVATAR}
          style={round}
        />
      )}
    </Stack>
  );
};
