import { OutputBlock, type OutputBlockProps } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import {
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

import type { CSSProperties, ReactElement } from 'react';

const stage = createStage();

const CONTENT = '.burni-output-block__content';
const COPY = '.burni-output-block__copy';

const draw = async (props: Partial<OutputBlockProps> = {}): Promise<void> => {
  await stage.draw(
    <OutputBlock
      label="result"
      text="done"
      maxHeight="80px"
      {...props}
    />,
  );
};

const tall = (px: number): ReactElement => {
  const style: CSSProperties = { height: px };

  return <div className="tall" style={style}>done</div>;
};

const stop = (): string | null => {
  return one(CONTENT).getAttribute('tabindex');
};

describe('OutputBlock with content', () => {
  it('stands in the same well as the text, in the reading font', async () => {
    await draw();

    const looks = [
      'background-color',
      'border-radius',
      'box-shadow',
    ];
    const plain = looks
      .map((look) => {
        return styles('.burni-code-line', look)[0];
      });
    const [mono] = styles('.burni-code-line__text', 'font-family');

    stage.host().style.whiteSpace = 'pre';
    await draw({ children: 'done' });

    const drawn = looks
      .map((look) => {
        return styles('.burni-output-block__well', look)[0];
      });
    const [font] = styles(CONTENT, 'font-family');
    const { fontFamily: body } = getComputedStyle(document.body);
    const [space] = styles(CONTENT, 'white-space');

    expect(drawn).toEqual(plain);
    expect(font).not.toBe(mono);
    expect(font).toBe(body);
    expect(space).toBe('normal');
  });

  it('scrolls past its height, and takes a tab stop only while it does', async () => {
    await draw({ children: tall(20) });

    const short = stop();

    await draw({ children: tall(400) });
    await expect.poll(stop).toBe('0');

    const { clientHeight, scrollHeight } = one(CONTENT);

    await userEvent.tab();

    const { activeElement } = document;
    const outline = styles(CONTENT, 'outline-style');

    expect(short).toBeNull();
    expect(clientHeight).toBe(80);
    expect(scrollHeight).toBeGreaterThan(400);
    expect(activeElement).toBe(one(CONTENT));
    expect(outline).toEqual(['solid']);
  });

  it('notices content that arrived late and grows without being drawn again', async () => {
    await draw({ children: 'done' });
    // With the padding exactly the height allowed, so growing leaves the scroller's own box alone.
    await draw({ children: tall(62) });

    const short = stop();

    one('.tall').style.height = '400px';

    await expect.poll(stop).toBe('0');

    expect(short).toBeNull();
  });

  it('brings its copy button up for the pointer', async () => {
    await draw({ children: 'done' });

    const [away] = styles(COPY, 'opacity');

    await userEvent.hover(page.getByText('done'));
    await still(COPY);

    const [over] = styles(COPY, 'opacity');

    expect([away, over]).toEqual(['0', '1']);
  });
});
