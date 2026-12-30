import {
  Badge,
  Button,
  Calendar,
  Card,
  CodeLine,
  type DateValue,
  LinkOverlay,
  MetricCard,
  parseDate,
  ProgressCircular,
  ProgressLinear,
  SegmentedControl,
  Slider,
  Stack,
  Status,
  Switch,
} from '@burni-ui/react';
import { useState } from 'react';

import { categories } from '../catalog.ts';
import {
  linkTo,
  OVERVIEW,
  placeOf,
} from '../utils/routeUtils.ts';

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

const percent = (value: number): string => {
  return `${String(value)}%`;
};

const NAMES_SHOWN = 4;

const COUNT = categories
  .flatMap(({ entries }) => {
    return entries;
  })
  .length;

const FACTS = [
  {
    title: `${String(COUNT)} components`,
    text: 'From a button to a date picker, a table and a tour, with an example and an API for each.',
  },
  {
    title: 'Glass or flat',
    text: 'Glass that bends what is behind it, as clear as you set it, or plain surfaces for dense pages.',
  },
  {
    title: 'Your colour',
    text: 'One accent repaints everything, in light and in dark. Try it under Settings, in the corner.',
  },
  {
    title: 'For every reader',
    text: 'Works from the keyboard, is tested for accessibility, and keeps still for reduced motion.',
  },
];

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
              checked={weekends}
              onCheckedChange={setWeekends}
            />
            <Switch
              label="Play sounds"
              checked={sounds}
              onCheckedChange={setSounds}
            />
            <Slider
              label="Volume"
              value={volume}
              onValueChange={setVolume}
              formatValue={percent}
            />
            <Stack direction="row" gap="sm">
              <Button variant="primary">Save</Button>
              <Button>Cancel</Button>
            </Stack>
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
            <Stack gap="lg">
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
              <ProgressLinear
                label="Photos"
                value={volume}
                showValue
              />
            </Stack>
          </Card>
        </div>
      </section>

      <CodeLine text="npm install @burni-ui/react @burni-ui/design @burni-ui/tokens" />

      <ul className="facts">
        {FACTS
          .map(({ title, text }) => {
            return (
              <li key={title}>
                <h2>{title}</h2>
                <p>{text}</p>
              </li>
            );
          })}
      </ul>

      <section className="kinds" aria-labelledby="kinds">
        <h2 id="kinds">What is in it</h2>
        <ul className="tiles">
          {categories
            .map(({
              slug,
              title,
              entries,
            }) => {
              const names = entries
                .slice(0, NAMES_SHOWN)
                .map((entry) => {
                  return entry.title;
                })
                .join(', ');

              return (
                <li className="tile kind" key={slug}>
                  <LinkOverlay href={linkTo('components', OVERVIEW, slug)}>{title}</LinkOverlay>
                  <span className="kind-count">{entries.length}</span>
                  <p>{`${names} and more`}</p>
                </li>
              );
            })}
        </ul>
      </section>
    </main>
  );
};
