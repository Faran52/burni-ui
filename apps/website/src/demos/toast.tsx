import { Button, useToast } from '@burni-ui/react';

const REQUEST = {
  text: 'Changes saved',
  tone: 'success',
} as const;

// Put one ToastProvider at the root of the app, then push from anywhere in it.
export const Basic = () => {
  const toast = useToast();

  const save = () => {
    toast.push(REQUEST);
  };

  return <Button onClick={save}>Save</Button>;
};
