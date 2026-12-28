import { ProgressLinear } from '@linteljs/design-react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import { page } from 'vitest/browser';

it('runs a busy vertical bar along its height, not across it', async () => {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);

  root.render(
    <ProgressLinear
      value={null}
      label="Indexing"
      orientation="vertical"
    />,
  );

  const bar = page.getByRole('progressbar');

  await expect.element(bar).toBeInTheDocument();

  const range = document.querySelector('.ljd-progress__range');
  const [sweep] = range?.getAnimations() ?? [];
  const effect = sweep?.effect;
  const frames = effect instanceof KeyframeEffect ? effect.getKeyframes() : [];
  const tops = frames
    .map((frame) => {
      return frame.top;
    });

  expect(tops).toEqual(['-40%', '100%']);

  root.unmount();
  host.remove();
});
