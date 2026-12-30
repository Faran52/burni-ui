import { AspectRatio, Skeleton } from '@burni-ui/react';

const WIDESCREEN = 1.78;

// The box keeps its shape as the page narrows, so nothing jumps when the picture arrives.
export const Basic = () => {
  return <AspectRatio ratio={WIDESCREEN}><Skeleton width="100%" height="100%" /></AspectRatio>;
};

// A ratio of one, for a thumbnail.
export const Square = () => {
  return <div style={THUMBNAIL}><AspectRatio ratio={1}><Skeleton width="100%" height="100%" /></AspectRatio></div>;
};

const THUMBNAIL = { width: 120 };

// Pictures of different sizes line up when their boxes agree.
export const Gallery = () => {
  return (
    <div style={GRID}>
      {SHOTS
        .map((shot) => {
          return <AspectRatio key={shot} ratio={SCREENSHOT}><Skeleton width="100%" height="100%" /></AspectRatio>;
        })}
    </div>
  );
};

const GRID = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 12,
};
const SHOTS = [
  'first',
  'second',
  'third',
];
const SCREENSHOT = 1.33;
