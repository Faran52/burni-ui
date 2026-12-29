import {
  Button,
  Card,
  Material,
} from '@burni-ui/react';

// Glass and shadow, for controls that float over content.
export const Chrome = () => {
  return (
    <Material tier="chrome">
      <Card title="Chrome"><Button>Continue</Button></Card>
    </Material>
  );
};

// Ink on paper, for the content itself.
export const Flat = () => {
  return (
    <Material tier="flat">
      <Card title="Flat"><Button>Continue</Button></Card>
    </Material>
  );
};
