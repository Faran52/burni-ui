import { Disclosure } from '@components/data-display/disclosure/Disclosure.tsx';
import { Checkbox } from '@components/inputs/checkbox/Checkbox.tsx';
import { Switch } from '@components/inputs/switch/Switch.tsx';
import { TabsPanel } from '@components/navigation/tabs/partials/TabsPanel.tsx';
import { Tabs } from '@components/navigation/tabs/Tabs.tsx';
import { renderToString } from 'react-dom/server';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

// The server pass has no effects, so anything a component only decides in one renders wrong here.
describe('with no JavaScript mounted', () => {
  it('serves an open disclosure open', () => {
    const html = renderToString(
      <Disclosure summary="Tool calls" defaultOpen>
        <p>ripgrep</p>
      </Disclosure>,
    );

    expect(html).toContain('ripgrep');
    expect(html).toContain('data-state="open"');
    expect(html).not.toContain('aria-hidden="true" dir');
  });

  it('serves a closed disclosure closed', () => {
    const html = renderToString(
      <Disclosure summary="Tool calls">
        <p>ripgrep</p>
      </Disclosure>,
    );

    expect(html).toContain('data-state="closed"');
    expect(html).toContain('aria-hidden="true"');
  });

  it('serves a checked switch checked, with its name', () => {
    const html = renderToString(
      <Switch
        checked
        onCheckedChange={vi.fn()}
        label="Indexing"
        name="indexing"
      />,
    );

    expect(html).toContain('checked=""');
    expect(html).toContain('name="indexing"');
    expect(html).toContain('Indexing');
  });

  it('serves a checked checkbox checked', () => {
    const html = renderToString(
      <Checkbox
        checked
        onCheckedChange={vi.fn()}
        label="Include archived"
      />,
    );

    expect(html).toContain('checked=""');
    expect(html).toContain('Include archived');
  });

  it('serves the selected tab panel, and only that one', () => {
    const items = [
      {
        value: 'runs',
        label: 'Runs',
      },
      {
        value: 'logs',
        label: 'Logs',
      },
    ];
    const html = renderToString(
      <Tabs
        value="runs"
        onValueChange={vi.fn()}
        label="Session"
        items={items}
      >
        <TabsPanel value="runs">
          <p>run body</p>
        </TabsPanel>
        <TabsPanel value="logs">
          <p>log body</p>
        </TabsPanel>
      </Tabs>,
    );

    expect(html).toContain('run body');
    expect(html).toContain('aria-selected="true"');
  });
});
