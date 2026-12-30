import {
  Badge,
  MetricCard,
  Panel,
  Status,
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
  running,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

describe('a change in place', () => {
  it('eases the tone of a badge and a status, and neither as they open', async () => {
    await stage.draw(
      <>
        <Badge tone="success">Live</Badge>
        <Status tone="success">Passed</Status>
      </>,
    );

    const atFirst = running('.burni-badge, .burni-status');

    await stage.draw(
      <>
        <Badge tone="error">Live</Badge>
        <Status tone="error">Passed</Status>
      </>,
    );

    const badge = new Set(running('.burni-badge'));
    const status = running('.burni-status');

    expect(atFirst).toEqual([]);
    expect(badge).toEqual(new Set(['color', 'background-color']));
    expect(status).toEqual(['color']);
  });

  it('trades the figure of a metric when it changes, and not as it opens', async () => {
    const trade = vi.spyOn(Element.prototype, 'animate');

    await stage.draw(<MetricCard label="Runs" value="128" />);

    const atFirst = trade.mock.calls.length;

    await stage.draw(<MetricCard label="Runs" value="129" />);

    const traded = [...trade.mock.contexts];

    trade.mockRestore();

    expect(atFirst).toBe(0);
    expect(traded).toEqual([one('.burni-metric-card__figure')]);
  });

  it('keeps a written mark of a status clear of its word', async () => {
    await stage.draw(<Status icon="✓">Passed</Status>);

    const word = document.createRange();

    word.selectNodeContents(one('.burni-status').lastChild ?? document.body);

    const { left } = word.getBoundingClientRect();
    const { right } = one('.burni-status__icon').getBoundingClientRect();

    expect(left - right).toBeCloseTo(6, 0);
  });

  it('sets the title of a panel in a stronger ink than its text', async () => {
    await stage.draw(<Panel title="Activity" titleAs="h3"><Status>Quiet</Status></Panel>);

    const [title] = styles('.burni-panel__title', 'color');
    const [quiet] = styles('.burni-status', 'color');

    expect(title).not.toBe(quiet);
  });
});
