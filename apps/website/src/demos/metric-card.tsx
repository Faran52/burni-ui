import { MetricCard } from '@burni-ui/react';

// A label, a figure and a hint that gives it meaning.
export const Basic = () => {
  return (
    <MetricCard
      label="Runs today"
      value="128"
      hint="12 more than yesterday"
    />
  );
};

// An icon helps when several cards stand together.
export const WithIcon = () => {
  return (
    <MetricCard
      label="Spent"
      value="€ 250"
      icon="€"
      hint="Half of this month’s budget"
    />
  );
};

// Cards in a grid share one width.
export const Several = () => {
  return (
    <div style={GRID}>
      <MetricCard label="Passed" value="120" />
      <MetricCard label="Failed" value="8" />
      <MetricCard label="Waiting" value="3" />
    </div>
  );
};

const GRID = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(8rem, 1fr))',
  gap: 12,
};
