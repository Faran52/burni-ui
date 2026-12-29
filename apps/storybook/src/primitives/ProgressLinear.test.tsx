import { ProgressLinear } from '@burni-ui/react';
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

  const range = document.querySelector('.burni-progress__range');
  const [sweep] = range?.getAnimations() ?? [];
  const effect = sweep?.effect;
  const frames = effect instanceof KeyframeEffect ? effect.getKeyframes() : [];
  const places = frames
    .map((frame) => {
      return frame.translate;
    });

  expect(places).toEqual(['0px -100%', '0px 182%']);

  root.unmount();
  host.remove();
});
