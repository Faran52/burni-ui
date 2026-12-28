import { Dialog } from '@linteljs/design-react';
import { type FC, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';

const Owner: FC = () => {
  const [open, setOpen] = useState(true);

  return (
    <Dialog
      open={open}
      onClose={() => {
        setOpen(false);
      }}
      title="Settings"
    >
      Body
    </Dialog>
  );
};

it('stays on the page while it leaves, and only then hides', async () => {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);

  root.render(<Owner />);

  const dialog = page.getByRole('dialog', { name: 'Settings' });

  await expect.element(dialog).toBeVisible();

  const content = dialog.element();
  const arrival = getComputedStyle(content).animationName;
  const hiddenWhileClosed: boolean[] = [];
  const animations: string[] = [];
  const observer = new MutationObserver(() => {
    if (content.getAttribute('data-state') === 'closed') {
      const isHidden = content.hasAttribute('hidden');

      hiddenWhileClosed.push(isHidden);

      if (!isHidden) {
        const { animationName } = getComputedStyle(content);

        animations.push(animationName);
      }
    }
  });

  observer.observe(content, { attributes: true });
  await userEvent.keyboard('{Escape}');

  await expect.poll(() => {
    return content.hasAttribute('hidden');
  }).toBe(true);

  observer.disconnect();

  expect(hiddenWhileClosed[0]).toBe(false);
  const departure = animations.at(-1);

  expect(departure).toBeDefined();
  expect(departure).not.toBe(arrival);

  root.unmount();
  host.remove();
});
