import { ToggleGroup } from '@linteljs/design-react';
import { type FC, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

const ITEMS = [
  {
    value: 'bold',
    label: 'Bold',
  },
  {
    value: 'italic',
    label: 'Italic',
  },
];

// The story's `updateArgs` has no store to reach outside Storybook, so the value lives here.
const Owner: FC = () => {
  const [value, setValue] = useState(['bold']);

  return (
    <ToggleGroup
      items={ITEMS}
      value={value}
      onValueChange={setValue}
      label="Emphasis"
    />
  );
};

const transitionsWhenOn = (element: Element): Promise<string[]> => {
  return new Promise((resolve) => {
    const observer = new MutationObserver(() => {
      if (element.getAttribute('data-state') === 'on') {
        observer.disconnect();

        resolve(element
          .getAnimations()
          .flatMap((animation) => {
            const transitionProperties = animation instanceof CSSTransition ? [animation.transitionProperty] : [];

            return transitionProperties;
          }));
      }
    });

    observer.observe(element, {
      attributes: true,
      attributeFilter: ['data-state'],
    });
  });
};

describe('ToggleGroup motion', () => {
  it('fades a pressed item in rather than snapping it on', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);

    root.render(<Owner />);

    const item = page.getByRole('radio', { name: 'Italic' });
    const itemElement = await vi.waitFor(() => {
      return item.element();
    });
    const pressed = transitionsWhenOn(itemElement);

    await userEvent.click(item);

    const pressedReport = await pressed;

    expect(pressedReport).toContain('background-color');
    root.unmount();
  });
});
