import {
  Button,
  Card,
  Stack,
  Tour,
  type TourStep,
} from '@burni-ui/react';
import { useState } from 'react';

const byId = (id: string) => {
  return (): HTMLElement | null => {
    return document.querySelector<HTMLElement>(`#${id}`);
  };
};

const RUNS: readonly TourStep[] = [
  {
    id: 'welcome',
    title: 'Welcome',
    detail: 'Two stops, and you can leave at any of them.',
  },
  {
    id: 'new',
    title: 'Start a run',
    detail: 'Pick an agent and a folder, and it goes to work.',
    target: byId('demo-new-run'),
  },
  {
    id: 'list',
    title: 'Watch it work',
    detail: 'Every run stands here, the newest first.',
    target: byId('demo-runs'),
    placement: 'top',
  },
];

const NEWS: readonly TourStep[] = [
  {
    id: 'export',
    title: 'Export is new',
    detail: 'Take a report with you as a file.',
    target: byId('demo-export'),
  },
];

const LOST: readonly TourStep[] = [
  {
    id: 'archive',
    title: 'Your archive',
    detail: 'Finished runs move to the archive once there are any.',
    target: byId('demo-archive'),
  },
];

const stepOf = (current: number, total: number): string => {
  return `Stop ${String(current)} of ${String(total)}`;
};

// A step points at its target, or stands in the middle without one. The arrow keys walk it too.
export const Basic = () => {
  const [open, setOpen] = useState(false);

  const show = () => {
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
  };

  return (
    <Stack gap="md" align="start">
      <Button onClick={show}>Show me round</Button>
      <Button id="demo-new-run" variant="primary">New run</Button>
      <Card id="demo-runs">Twelve runs, two of them at work.</Card>
      <Tour
        steps={RUNS}
        open={open}
        onClose={hide}
        progressLabel={stepOf}
      />
    </Stack>
  );
};

// One step is enough to point out something new.
export const OneStep = () => {
  const [open, setOpen] = useState(false);

  const show = () => {
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
  };

  return (
    <Stack gap="md" align="start">
      <Button onClick={show}>What is new</Button>
      <Button id="demo-export">Export</Button>
      <Tour
        steps={NEWS}
        open={open}
        onClose={hide}
        doneLabel="Got it"
      />
    </Stack>
  );
};

// A target that is not on the page does not stop the tour.
export const MissingTarget = () => {
  const [open, setOpen] = useState(false);

  const show = () => {
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
  };

  return (
    <>
      <Button onClick={show}>Where is the archive?</Button>
      <Tour
        steps={LOST}
        open={open}
        onClose={hide}
      />
    </>
  );
};
