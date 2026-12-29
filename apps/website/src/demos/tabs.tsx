import { Tabs, TabsPanel } from '@burni-ui/react';
import { useState } from 'react';

const TABS = [
  {
    value: 'overview',
    label: 'Overview',
  },
  {
    value: 'runs',
    label: 'Runs',
  },
  {
    value: 'settings',
    label: 'Settings',
  },
];

// The arrow keys move between tabs, and Tab goes into the panel.
export const Basic = () => {
  const [tab, setTab] = useState('overview');

  return (
    <Tabs
      label="Project"
      items={TABS}
      value={tab}
      onChange={setTab}
    >
      <TabsPanel value="overview">What the project is.</TabsPanel>
      <TabsPanel value="runs">What it has done.</TabsPanel>
      <TabsPanel value="settings">How it behaves.</TabsPanel>
    </Tabs>
  );
};

export const Vertical = () => {
  const [tab, setTab] = useState('runs');

  return (
    <Tabs
      label="Settings"
      orientation="vertical"
      items={TABS}
      value={tab}
      onChange={setTab}
    >
      <TabsPanel value="overview">What the project is.</TabsPanel>
      <TabsPanel value="runs">What it has done.</TabsPanel>
      <TabsPanel value="settings">How it behaves.</TabsPanel>
    </Tabs>
  );
};
