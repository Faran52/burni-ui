import {
  Card,
  Input,
  Material,
  type MaterialProps,
  type MaterialTier,
  Popover,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

import type { ReactNode } from 'react';

const stage = createStage();

const draw = async (props: Partial<MaterialProps>): Promise<void> => {
  await stage.draw(<Material {...props}><Card title="Sessions">Body</Card></Material>);
};

const CARD = '.burni-card';

describe('a material', () => {
  it('is glass by default and opaque when flat', async () => {
    await draw({});

    const [glass] = styles(CARD, 'backdrop-filter');

    await draw({ tier: 'flat' });

    const [flat] = styles(CARD, 'backdrop-filter');

    expect(glass).toContain('blur');
    expect(flat).toBe('none');
  });

  it('gives glass its own wells back inside a flat one', async () => {
    const onValueChange = vi.fn();

    const well = (tier: MaterialTier, className: string): ReactNode => {
      return (
        <Material tier={tier}>
          <div className={className}>
            <Input
              value=""
              onValueChange={onValueChange}
              label="Workspace"
            />
          </div>
        </Material>
      );
    };

    await stage.draw(
      <>
        {well('chrome', 'glass')}
        <Material tier="flat">{well('chrome', 'nested')}</Material>
        {well('flat', 'flat')}
      </>,
    );

    const [
      glass,
      nested,
      flat,
    ] = [
      'glass',
      'nested',
      'flat',
    ]
      .map((name) => {
        return styles(`.${name}`, '--sink-edge')[0];
      });

    expect(nested).toBe(glass);
    expect(flat).not.toBe(glass);
  });

  it('takes no room of its own, so what it holds is laid out by what holds it', async () => {
    const row = { display: 'flex' };
    const grow = { flex: 1 };

    await stage.draw(
      <div style={row}>
        <Material><div className="held" style={grow}>Body</div></Material>
      </div>,
    );

    const { offsetWidth } = one('.held');

    expect(offsetWidth).toBe(stage.host().offsetWidth);
  });

  it('turns only the direction when nested with only a direction, popups included', async () => {
    await stage.draw(
      <Material tier="flat">
        <Material dir="rtl">
          <Card title="Sessions">Body</Card>
          <Popover trigger="Open" title="Filters">Body</Popover>
        </Material>
      </Material>,
    );

    const both = '.burni-card, .burni-popover';
    const directions = styles(both, 'direction');
    const filters = styles(both, 'backdrop-filter');

    expect(directions).toEqual(['rtl', 'rtl']);
    expect(filters).toEqual(['none', 'none']);
  });
});
