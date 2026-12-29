import { ProgressLinear } from '@burni-ui/react';

export const Basic = () => {
  return (
    <ProgressLinear
      label="Uploading"
      value={64}
      showValue
    />
  );
};

// No value means that nobody knows how long is left.
export const Indeterminate = () => {
  return <ProgressLinear label="Connecting" value={null} />;
};
