import { Badge, BarRow } from '@burni-ui/react';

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

// You decide how each figure is written.
export const Basic = () => {
  return (
    <BarRow
      label="Minutes by project"
      rows={ROWS}
      formatValue={formatMinutes}
    />
  );
};

const DISKS = [{
  key: 'photos',
  label: 'photos',
  value: 62,
}, {
  key: 'music',
  label: 'music',
  value: 18,
}];

const formatPercent = (value: number): string => {
  return `${String(value)}%`;
};

// Set max when the bars are parts of a whole. Left out, the longest bar is full.
export const OutOfWhole = () => {
  return (
    <BarRow
      label="Share of the disk"
      max={100}
      rows={DISKS}
      formatValue={formatPercent}
    />
  );
};

const LANGUAGES = [{
  key: 'ts',
  label: 'TypeScript',
  value: 320,
  qualifier: <Badge tone="info">Main</Badge>,
  trailing: '12 files',
}, {
  key: 'css',
  label: 'CSS',
  value: 84,
  trailing: '3 files',
}];

const formatLines = (value: number): string => {
  return `${String(value)} lines`;
};

// A mark beside the label, and a second figure at the end.
export const TwoFigures = () => {
  return (
    <BarRow
      label="Lines by language"
      rows={LANGUAGES}
      formatValue={formatLines}
    />
  );
};
