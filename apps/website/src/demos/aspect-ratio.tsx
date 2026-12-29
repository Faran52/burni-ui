import { AspectRatio, Skeleton } from '@burni-ui/react';

const WIDESCREEN = 1.78;

// The box keeps its shape as the page narrows, so nothing jumps when the picture arrives.
export const Basic = () => {
  return <AspectRatio ratio={WIDESCREEN}><Skeleton width="100%" height="100%" /></AspectRatio>;
};
