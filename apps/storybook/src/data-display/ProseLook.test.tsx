import { Prose, proseElements } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { page } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const RIGHT = { textAlign: 'right' } as const;

const {
  a: Link,
  h1: First,
  h2: Second,
  h3: Third,
  h4: Fourth,
  input: Check,
  li: Item,
  p: Text,
  pre: Pre,
  table: Table,
  td: Cell,
  ul: Bullets,
} = proseElements;

const boxOf = (selector: string): DOMRect => {
  return one(selector).getBoundingClientRect();
};

describe('Prose', () => {
  it('starts and ends flush, with a heading nearer to its own text than to the last', async () => {
    await stage.draw(
      <Prose>
        <Text id="before">Before</Text>
        <Second>Heading</Second>
        <Text id="after">After</Text>
      </Prose>,
    );

    const { top, bottom } = boxOf('.burni-prose');
    const before = boxOf('#before');
    const heading = boxOf('.burni-prose__h2');
    const after = boxOf('#after');

    expect(before.top).toBe(top);
    expect(after.bottom).toBe(bottom);
    expect(heading.top - before.bottom).toBeCloseTo(24, 0);
    expect(after.top - heading.bottom).toBeCloseTo(8, 0);
  });

  it('steps its headings down in size, then in colour', async () => {
    await stage.draw(
      <Prose>
        <First>One</First>
        <Second>Two</Second>
        <Third>Three</Third>
        <Fourth>Four</Fourth>
      </Prose>,
    );

    const selector = '.burni-prose > *';
    const sizes = styles(selector, 'font-size')
      .map(Number.parseFloat);
    const colours = new Set(styles(selector, 'color'));
    const descending = sizes
      .toSorted((a, b) => {
        return b - a;
      });
    const distinct = new Set(sizes);

    expect(sizes).toEqual(descending);
    expect(distinct.size).toBe(4);
    expect(colours.size).toBe(2);
  });

  it('keeps a heading for a screen reader off the page', async () => {
    await stage.draw(<Prose><Second className="sr-only">Footnotes</Second></Prose>);

    const { width, height } = boxOf('.burni-prose__h2');

    expect(width).toBe(1);
    expect(height).toBe(1);
  });

  it('underlines a link, so that colour alone does not tell it apart', async () => {
    await stage.draw(<Prose><Link href="#there">There</Link></Prose>);

    const [line] = styles('.burni-prose__a', 'text-decoration-line');
    const target = one('.burni-prose__a').getAttribute('href');

    expect(line).toBe('underline');
    expect(target).toBe('#there');
  });

  it('names the box of a task by its line, and stands it where the bullet was', async () => {
    await stage.draw(
      <Prose>
        <Bullets>
          <Item>Bullet</Item>
          <Item className="task-list-item">
            <Check checked />
            Write the parser
          </Item>
          <Item id="own" className="task-list-item">
            <Check checked={false} />
            Remove the old one
          </Item>
        </Bullets>
      </Prose>,
    );

    const done = page.getByRole('checkbox', { name: 'Write the parser' });
    const open = page.getByRole('checkbox', { name: 'Remove the old one' });
    const bullets = styles('.burni-prose__li', 'list-style-type');
    const { left: box } = boxOf('.burni-prose__input');
    const { left: line } = boxOf('.burni-prose__li');

    await expect.element(done).toBeChecked();
    await expect.element(open).not.toBeChecked();
    await expect.element(open).toBeDisabled();

    expect(bullets).toEqual([
      'disc',
      'none',
      'none',
    ]);

    expect(box).toBeLessThan(line);
  });

  it('scrolls a wide table in its own place, by keyboard too', async () => {
    const word = 'unbroken'.repeat(20);

    const table = (text: string) => {
      return (
        <Prose key={text}>
          <Table>
            <tbody>
              <tr>
                <Cell style={RIGHT}>{text}</Cell>
              </tr>
            </tbody>
          </Table>
        </Prose>
      );
    };

    await stage.draw(table('short'));

    const { tabIndex: still, offsetWidth: fits } = one('.burni-prose__scroll');
    const [align] = styles('.burni-prose__td', 'text-align');
    const { offsetWidth: filled } = one('.burni-prose__table');

    await stage.draw(table(word));

    const scroll = one('.burni-prose__scroll');

    expect(still).toBe(-1);
    expect(align).toBe('right');
    expect(filled).toBe(fits);
    expect(scroll.offsetWidth).toBe(600);
    expect(scroll.scrollWidth).toBeGreaterThan(600);

    await expect.poll(() => {
      return one('.burni-prose__scroll').tabIndex;
    }).toBe(0);
  });

  it('breaks a long word in its text', async () => {
    await stage.draw(<Prose><Text>{'unbroken'.repeat(40)}</Text></Prose>);

    expect(one('.burni-prose').scrollWidth).toBe(600);
  });

  it('leaves a kit component inside it as it is anywhere else', async () => {
    await stage.draw(
      <Prose>
        <Pre><code className="language-ts">return;</code></Pre>
        <Pre><code><b>already</b></code></Pre>
      </Prose>,
    );

    const blocks = all('.burni-code-block');
    const token = one('.burni-code-token');
    const [well] = styles('pre.burni-prose__pre', 'background-color');
    const [code] = styles('.burni-code-block', 'background-color');

    expect(blocks).toHaveLength(1);
    expect(token.dataset.token).toBe('keyword');
    expect(well).toBe(code);
  });
});
