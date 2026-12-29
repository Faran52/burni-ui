import {
  Badge,
  Card,
  CodeLine,
  LinkOverlay,
  SegmentedControl,
  Slider,
  Stack,
  Switch,
} from '@burni-ui/react';
import { useState } from 'react';

import { categories } from '../catalog.ts';
import { linkTo } from '../utils/routeUtils.ts';

const VIEWS = [
  {
    value: 'day',
    label: 'Day',
  },
  {
    value: 'week',
    label: 'Week',
  },
  {
    value: 'month',
    label: 'Month',
  },
];

const VOLUME = 60;

export const Home = () => {
  const [view, setView] = useState('week');
  const [on, setOn] = useState(true);
  const [volume, setVolume] = useState(VOLUME);

  return (
    <main className="home">
      <section className="hero">
        <div>
          <Badge tone="info">Before first release</Badge>
          <h1>React components with the feel of a Mac.</h1>
          <p className="lead">Springs, glass and full keyboard support, built on Zag and StyleX.</p>
          <CodeLine text="npm install @burni-ui/react @burni-ui/design @burni-ui/tokens" />
          <a className="hero-link" href={linkTo('components', 'button')}>Browse the components</a>
        </div>
        <Card title="Preferences">
          <Stack gap="lg">
            <SegmentedControl
              label="View"
              options={VIEWS}
              value={view}
              onChange={setView}
            />
            <Switch
              label="Show weekends"
              showLabel
              checked={on}
              onChange={setOn}
            />
            <Slider
              label="Volume"
              value={volume}
              onChange={setVolume}
            />
          </Stack>
        </Card>
      </section>
      {categories
        .map((category) => {
          return (
            <section key={category.title}>
              <h2>{category.title}</h2>
              <div className="tiles">
                {category.entries
                  .map((entry) => {
                    return (
                      <div className="tile" key={entry.slug}>
                        <LinkOverlay href={linkTo('components', entry.slug)}>{entry.title}</LinkOverlay>
                        <p>{entry.summary}</p>
                      </div>
                    );
                  })}
              </div>
            </section>
          );
        })}
    </main>
  );
};
