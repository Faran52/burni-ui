import { MetricCard } from '@burni-ui/react';

export const Basic = () => {
  return (
    <MetricCard
      label="Runs today"
      value="128"
      hint="12 more than yesterday"
    />
  );
};
