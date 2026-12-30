import { Card, Carousel } from '@burni-ui/react';

const releases = [
  {
    value: '2.4',
    content: <Card title="Version 2.4">Search looks inside log files.</Card>,
  },
  {
    value: '2.3',
    content: <Card title="Version 2.3">A build can be started again from any step.</Card>,
  },
  {
    value: '2.2',
    content: <Card title="Version 2.2">Tokens expire after ninety days.</Card>,
  },
  {
    value: '2.1',
    content: <Card title="Version 2.1">The queue shows who is waiting.</Card>,
  },
  {
    value: '2.0',
    content: <Card title="Version 2.0">Every project has its own secrets.</Card>,
  },
];

// One slide at a time, with buttons to move on.
export const Basic = () => {
  return <Carousel label="Releases" items={releases} />;
};

// The last page stays full, so it can share a slide with the one before.
export const Several = () => {
  return (
    <Carousel
      label="Earlier releases"
      items={releases}
      slidesPerPage={2}
    />
  );
};

// It waits while the pointer or the focus is on it, and never starts for a reader who asked for less motion.
export const Rotating = () => {
  return (
    <Carousel
      label="Highlights"
      items={releases}
      autoplay={6000}
    />
  );
};
