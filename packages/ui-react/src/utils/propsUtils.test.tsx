import { skeletonStyles } from '@burni-ui/design';
import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { machinePart } from './propsUtils.ts';

describe('machinePart', () => {
  it('keeps both class names, which a spread drops one of', () => {
    const merged = machinePart({ className: 'from-machine' }, 'burni-thing');

    expect(merged.className).toContain('from-machine');
    expect(merged.className).toContain('burni-thing');
  });

  it('keeps both inline styles, because the machine writes layout the kit does not', () => {
    const rootProps = machinePart(
      { style: { touchAction: 'none' } },
      'burni-thing',
      skeletonStyles.size('40px', '8px'),
    );

    render(
      <div
        data-testid="probe"
        {...rootProps}
      />,
    );

    const probe = screen.getByTestId('probe');

    // StyleX owns the custom property's name, so the value is the stable half to assert on.
    expect(probe.style.touchAction).toBe('none');

    const probeStyle = probe.getAttribute('style');

    expect(probeStyle).toContain('40px');
  });

  it('leaves the machine its own attributes', () => {
    const merged = machinePart({
      'data-part': 'trigger',
      'aria-expanded': 'true',
    }, 'burni-thing');

    expect(merged['data-part']).toBe('trigger');
    expect(merged['aria-expanded']).toBe('true');
  });
});
