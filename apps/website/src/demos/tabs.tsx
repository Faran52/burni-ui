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
      onValueChange={setTab}
    >
      <TabsPanel value="overview">What the project is.</TabsPanel>
      <TabsPanel value="runs">What it has done.</TabsPanel>
      <TabsPanel value="settings">How it behaves.</TabsPanel>
    </Tabs>
  );
};

// In a column, with the panel beside them.
export const Vertical = () => {
  const [tab, setTab] = useState('runs');

  return (
    <Tabs
      label="Settings"
      orientation="vertical"
      items={TABS}
      value={tab}
      onValueChange={setTab}
    >
      <TabsPanel value="overview">What the project is.</TabsPanel>
      <TabsPanel value="runs">What it has done.</TabsPanel>
      <TabsPanel value="settings">How it behaves.</TabsPanel>
    </Tabs>
  );
};

const VIEWS = [
  {
    value: 'list',
    label: 'List',
    icon: '☰',
  },
  {
    value: 'board',
    label: 'Board',
    icon: '▦',
  },
  {
    value: 'archive',
    label: 'Archive',
    icon: '▤',
    disabled: true,
  },
];

// Icons beside the labels, and a tab that cannot be opened yet.
export const IconsAndDisabled = () => {
  const [tab, setTab] = useState('list');
  return (
    <Tabs
      label="View"
      items={VIEWS}
      value={tab}
      onValueChange={setTab}
    >
      <TabsPanel value="list">Every run, one to a row.</TabsPanel>
      <TabsPanel value="board">Runs by state.</TabsPanel>
      <TabsPanel value="archive">Runs you put away.</TabsPanel>
    </Tabs>
  );
};

// Only the icons show, and each label stays the name a screen reader hears.
export const IconOnly = () => {
  const [tab, setTab] = useState('board');
  return (
    <Tabs
      label="Layout"
      iconOnly
      items={VIEWS}
      value={tab}
      onValueChange={setTab}
    >
      <TabsPanel value="list">Every run, one to a row.</TabsPanel>
      <TabsPanel value="board">Runs by state.</TabsPanel>
      <TabsPanel value="archive">Runs you put away.</TabsPanel>
    </Tabs>
  );
};

// The arrow keys only move, and Enter opens. For a panel that is slow to load.
export const Manual = () => {
  const [tab, setTab] = useState('overview');
  return (
    <Tabs
      label="Reports"
      activationMode="manual"
      items={TABS}
      value={tab}
      onValueChange={setTab}
    >
      <TabsPanel value="overview">What the project is.</TabsPanel>
      <TabsPanel value="runs">What it has done.</TabsPanel>
      <TabsPanel value="settings">How it behaves.</TabsPanel>
    </Tabs>
  );
};
