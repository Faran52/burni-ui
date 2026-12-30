import {
  Badge,
  Button,
  Calendar,
  Card,
  CodeLine,
  type DateValue,
  MetricCard,
  parseDate,
  ProgressCircular,
  SegmentedControl,
  Slider,
  Stack,
  Status,
  Switch,
} from '@burni-ui/react';
import { useState } from 'react';

import { categories } from '../catalog.ts';
import { Tiles } from '../partials/Tiles.tsx';
import { linkTo, placeOf } from '../utils/routeUtils.ts';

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

const VISIT = parseDate('2026-03-09');

export const Home = () => {
  const [view, setView] = useState('week');
  const [weekends, setWeekends] = useState(true);
  const [sounds, setSounds] = useState(false);
  const [volume, setVolume] = useState(VOLUME);
  const [visit, setVisit] = useState<readonly DateValue[]>([VISIT]);

  return (
    <main className="home" id={placeOf()}>
      <section className="hero">
        <Badge tone="info">Before first release</Badge>
        <h1>React components with the feel of a Mac</h1>
        <p className="lead">Springs, glass and full keyboard support, built on Zag and StyleX.</p>
        <div className="hero-links">
          <Button variant="primary" href={linkTo('guides', 'getting-started')}>Get started</Button>
          <Button href={linkTo('components')}>Browse the components</Button>
        </div>
      </section>

      <section className="stage" aria-label="A few of the components">
        <Card title="Preferences">
          <Stack gap="lg">
            <SegmentedControl
              label="View"
              fill
              options={VIEWS}
              value={view}
              onValueChange={setView}
            />
            <Switch
              label="Show weekends"
              showLabel
              checked={weekends}
              onCheckedChange={setWeekends}
            />
            <Switch
              label="Play sounds"
              showLabel
              checked={sounds}
              onCheckedChange={setSounds}
            />
            <Slider
              label="Volume"
              value={volume}
              onValueChange={setVolume}
            />
          </Stack>
        </Card>
        <Card className="stage-month">
          <Calendar
            label="Visit"
            value={visit}
            onValueChange={setVisit}
          />
        </Card>
        <div className="stage-side">
          <MetricCard
            label="Runs today"
            value="128"
            hint="12 more than yesterday"
          />
          <Card title="Backup">
            <Stack
              direction="row"
              gap="lg"
              align="center"
            >
              <ProgressCircular
                label="Backing up"
                value={volume}
                showValue
              />
              <Status tone="success">All files are safe</Status>
            </Stack>
          </Card>
        </div>
      </section>

      <CodeLine text="npm install @burni-ui/react @burni-ui/design @burni-ui/tokens" />

      <Tiles categories={categories} />
    </main>
  );
};
