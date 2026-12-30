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

// Everything inside can read from right to left, whatever the page does.
export const RightToLeft = () => {
  return (
    <Material dir="rtl">
      <Card title="التخزين" action={<Button size="sm">ترقية</Button>}>
        استخدمت 12 من 50 غيغابايت.
      </Card>
    </Material>
  );
};
