import {
  Button,
  Dialog,
  Material,
} from '@burni-ui/react';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';

import '@burni-ui/tokens/tokens.css';
import '@burni-ui/design/styles.css';

const App = () => {
  const [open, setOpen] = useState(false);

  return (
    <Material>
      <Button
        variant="primary"
        onClick={() => {
          setOpen(true);
        }}
      >
        Save changes
      </Button>
      <Dialog
        open={open}
        title="Saved"
        onClose={() => {
          setOpen(false);
        }}
      >
        Every change is kept.
      </Dialog>
    </Material>
  );
};

const root = document.getElementById('root');

if (root !== null) {
  createRoot(root).render(<App />);
}
