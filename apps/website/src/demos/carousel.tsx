import { Card, Carousel } from '@burni-ui/react';
import { useState } from 'react';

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

const scenes = [
  ['Dawn', 'linear-gradient(#2b4c7e, #f2b880)'],
  ['Noon', 'linear-gradient(#cfe8ff, #ffffff)'],
  ['Dusk', 'linear-gradient(#5b2a86, #ff8c61)'],
  ['Night', 'linear-gradient(#05070d, #1d2b4f)'],
  ['Morning', 'linear-gradient(#f6d5a8, #9fc9e8)'],
]
  .map(([value = '', background]) => {
    const look = {
      height: '100%',
      background,
    };
    const slide = {
      value,
      content: <div style={look} />,
    };

    return slide;
  });

const MIDDLE = 2;
const box = { height: '320px' };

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

// Each slide fills the box, and it starts on the middle one.
export const EdgeToEdge = () => {
  const [page, setPage] = useState(MIDDLE);

  return (
    <>
      <div style={box}>
        <Carousel
          label="Scenes"
          items={scenes}
          page={page}
          onPageChange={setPage}
          edgeToEdge
        />
      </div>
      <p>{`Now: ${String(scenes[page]?.value)}`}</p>
    </>
  );
};
