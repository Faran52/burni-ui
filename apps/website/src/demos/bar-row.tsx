import { BarRow } from '@burni-ui/react';

const ROWS = [
  {
    key: 'web',
    label: 'Website',
    value: 42,
  },
  {
    key: 'api',
    label: 'API',
    value: 27,
  },
  {
    key: 'docs',
    label: 'Docs',
    value: 9,
  },
];

const formatMinutes = (value: number) => {
  return `${String(value)} min`;
};

export const Basic = () => {
  return (
    <BarRow
      label="Minutes by project"
      rows={ROWS}
      formatValue={formatMinutes}
    />
  );
};
