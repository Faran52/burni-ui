import {
  Button,
  Stack,
  useToast,
} from '@burni-ui/react';
import { useState } from 'react';

const SAVED = { text: 'Changes saved', tone: 'success' } as const;
const TONES = [
  { text: 'A new version is out', tone: 'info' },
  { text: 'Your changes are live', tone: 'success' },
  { text: 'Your trial ends on Friday', tone: 'warn' },
  { text: 'The payment did not go through', tone: 'error' },
] as const;
const SHORT_MS = 2000;

// Put one ToastProvider at the root of the app, then push from anywhere in it.
export const Basic = () => {
  const toast = useToast();

  const save = () => {
    toast.push(SAVED);
  };

  return <Button onClick={save}>Save</Button>;
};

// The tone picks the icon and the colour.
export const Tones = () => {
  const toast = useToast();

  return (
    <Stack
      direction="row"
      gap="sm"
      wrap
    >
      {TONES
        .map((request) => {
          return (
            <Button
              key={request.tone}
              onClick={() => {
                toast.push(request);
              }}
            >
              {request.tone}
            </Button>
          );
        })}
    </Stack>
  );
};

// One button at most, and it undoes what was just done.
export const Action = () => {
  const [archived, setArchived] = useState(false);
  const toast = useToast();

  const archive = () => {
    setArchived(true);

    toast.push({
      text: 'Run archived',
      action: 'Undo',
      onAction: () => {
        setArchived(false);
      },
    });
  };

  return (
    <Stack direction="row" gap="md">
      <Button onClick={archive}>Archive run</Button>
      <span>{archived ? 'Archived' : 'In the list'}</span>
    </Stack>
  );
};

// A second line says which one, or since when.
export const Detail = () => {
  const toast = useToast();

  const invite = () => {
    toast.push({
      text: 'Invitation sent',
      detail: 'ada@example.com has a week to accept.',
      tone: 'success',
    });
  };

  return <Button onClick={invite}>Invite Ada</Button>;
};

// The duration is in milliseconds. Give a longer message more time.
export const Duration = () => {
  const toast = useToast();

  const copy = () => {
    toast.push({ text: 'Link copied', duration: SHORT_MS });
  };

  return <Button onClick={copy}>Copy link</Button>;
};
