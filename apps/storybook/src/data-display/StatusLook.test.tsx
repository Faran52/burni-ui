import { Badge, Status } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const NARROW = { width: '90px' };
const TEXT = 'Waiting for the reviewer to answer';
const TONES = [
  'neutral',
  'info',
  'success',
  'warn',
  'error',
] as const;

describe('Status', () => {
  it('wraps where there is no room, with its icon on the first line, and a Badge does not', async () => {
    const icon = <svg width={12} height={12} />;

    await stage.draw(<Status icon={icon}>Waiting</Status>);

    const { offsetHeight: line } = one('.burni-status');

    await stage.draw(
      <div style={NARROW}>
        <Status icon={icon}>{TEXT}</Status>
        <Badge>{TEXT}</Badge>
      </div>,
    );

    const status = one('.burni-status').getBoundingClientRect();
    const mark = one('.burni-status svg').getBoundingClientRect();
    const { offsetHeight: badge } = one('.burni-badge');

    expect(status.height).toBeGreaterThan(line * 2);
    expect(status.width).toBeLessThanOrEqual(90);
    expect(mark.bottom).toBeLessThanOrEqual(status.top + line);
    expect(badge).toBeLessThanOrEqual(line);
  });

  it('has a colour for each tone', async () => {
    const colours = new Set<string>();

    for (const tone of TONES) {
      await stage.draw(<Status key={tone} tone={tone}>Indexed</Status>);

      const [colour = ''] = styles('.burni-status', 'color');

      colours.add(colour);
    }

    expect(colours.size).toBe(TONES.length);
  });
});
