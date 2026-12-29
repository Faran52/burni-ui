import { Switch } from '@linteljs/design-react';
import { type FC, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';

const Owner: FC = () => {
  const [checked, setChecked] = useState(false);

  return (
    <Switch
      checked={checked}
      onChange={setChecked}
      label="Index"
      showLabel
    />
  );
};

const nextFrame = (): Promise<number> => {
  return new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });
};

it('carries its thumb across rather than dropping it at the far end', async () => {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);

  root.render(<Owner />);

  const control = page.getByRole('switch', { name: 'Index' });

  await expect.element(control).toBeInTheDocument();

  const thumb = document.querySelector('.ljd-switch__thumb');

  const readLeft = (): number => {
    return thumb?.getBoundingClientRect().left ?? 0;
  };

  const start = readLeft();
  const lefts: number[] = [];

  const settled = (): boolean => {
    const last = lefts.slice(-5);

    return last
      .every((left) => {
        return left > start + 5 && left === last[0];
      });
  };

  // Until it lands, not for a count of frames: a slow machine clicks late.
  const watch = async (): Promise<void> => {
    while (lefts.length < 5 || !settled()) {
      await nextFrame();

      const left = readLeft();

      lefts.push(left);
    }
  };

  const watching = watch();

  await userEvent.click(page.getByText('Index'));
  await watching;

  const end = Math.max(...lefts);
  const between = lefts
    .filter((left) => {
      return left > start + 1 && left < end - 1;
    });

  expect(between.length).toBeGreaterThan(1);

  root.unmount();
  host.remove();
});
