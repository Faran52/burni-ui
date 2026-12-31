import { render, waitFor } from '@testing-library/react';
import { noop } from 'es-toolkit';
import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  Accordion,
  AngleSlider,
  Autocomplete,
  Avatar,
  Calendar,
  Carousel,
  Checkbox,
  ColorPicker,
  ContextMenu,
  DateInput,
  DatePicker,
  Drawer,
  Field,
  Fieldset,
  FileUpload,
  FloatingPanel,
  HoverCard,
  ImageCropper,
  Listbox,
  Marquee,
  Menu,
  NavigationMenu,
  PaneDivider,
  parseDate,
  PinInput,
  Popover,
  ProgressCircular,
  ProgressLinear,
  QRCode,
  RatingGroup,
  ResizeHandle,
  ScrollArea,
  SegmentedControl,
  Select,
  Sidebar,
  SignaturePad,
  Slider,
  Steps,
  Switch,
  TableOfContents,
  Tabs,
  TimePicker,
  Timer,
  ToggleGroup,
  Tooltip,
  Tour,
} from './index.ts';

import type { ReactElement } from 'react';

interface Placed {
  readonly part: string;
  readonly element: ReactElement;
}

const options = [
  {
    value: 'day',
    label: 'Day',
  },
  {
    value: 'week',
    label: 'Week',
  },
];

const panes = [
  {
    id: 'files',
    content: 'Files',
  },
  {
    id: 'editor',
    content: 'Editor',
  },
];

const stops = [
  {
    id: 'files',
    title: 'Files',
    detail: 'Every file of the run.',
  },
];

const sections = [
  {
    value: 'day',
    summary: 'Day',
    title: 'Day',
    content: 'One day',
  },
];

const cells = ['', ''];
const days = [parseDate('2026-03-05')];

const placed: readonly Placed[] = [
  {
    part: 'burni-accordion',
    element: <Accordion id="mine" items={sections} />,
  },
  {
    part: 'burni-angle-slider',
    element: (
      <AngleSlider
        id="mine"
        label="Angle"
        value={45}
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-autocomplete',
    element: (
      <Autocomplete
        id="mine"
        label="Range"
        options={options}
        value="day"
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-avatar',
    element: <Avatar id="mine" name="Ada Lovelace" />,
  },
  {
    part: 'burni-calendar',
    element: (
      <Calendar
        id="mine"
        label="Visit"
        value={days}
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-checkbox',
    element: (
      <Checkbox
        id="mine"
        label="Daily"
        checked
        onCheckedChange={noop}
      />
    ),
  },
  {
    part: 'burni-field',
    element: (
      <Field id="mine" label="Start">
        {(control) => {
          return <input {...control} />;
        }}
      </Field>
    ),
  },
  {
    part: 'burni-context-menu',
    element: (
      <ContextMenu
        id="mine"
        label="Range"
        items={options}
        onSelect={noop}
      >
        One day
      </ContextMenu>
    ),
  },
  {
    part: 'burni-fieldset',
    element: <Fieldset id="mine" label="Range">Daily</Fieldset>,
  },
  {
    part: 'burni-file-upload',
    element: (
      <FileUpload
        id="mine"
        label="Logs"
        value={[]}
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-hover-card__trigger',
    element: <HoverCard id="mine" trigger="Ada">Wrote notes</HoverCard>,
  },
  {
    part: 'burni-date-input',
    element: (
      <DateInput
        id="mine"
        label="Visit"
        value={null}
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-date-input',
    element: (
      <DatePicker
        id="mine"
        label="Visit"
        value={null}
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-date-input',
    element: (
      <TimePicker
        id="mine"
        label="Start"
        value={null}
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-drawer',
    element: (
      <Drawer
        id="mine"
        open
        title="Runs"
        onClose={noop}
      >
        Body
      </Drawer>
    ),
  },
  {
    part: 'burni-navigation-menu',
    element: <NavigationMenu id="mine" items={[]} />,
  },
  {
    part: 'burni-floating-panel',
    element: (
      <FloatingPanel
        id="mine"
        open
        title="Runs"
        onClose={noop}
      >
        Body
      </FloatingPanel>
    ),
  },
  {
    part: 'burni-sidebar',
    element: <Sidebar id="mine" groups={[]} />,
  },
  {
    part: 'burni-marquee',
    element: (
      <Marquee
        id="mine"
        label="Latest"
        items={[]}
      />
    ),
  },
  {
    part: 'burni-image-cropper',
    element: (
      <ImageCropper
        id="mine"
        label="Photo"
        src="data:,"
      />
    ),
  },
  {
    part: 'burni-listbox',
    element: (
      <Listbox
        id="mine"
        label="Range"
        options={options}
        value={[]}
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-button',
    element: (
      <Menu
        id="mine"
        trigger="Range"
        items={options}
        onSelect={noop}
      />
    ),
  },
  {
    part: 'burni-panes',
    element: (
      <PaneDivider
        id="mine"
        label="Resize"
        panes={panes}
      />
    ),
  },
  {
    part: 'burni-resize-handle',
    element: (
      <ResizeHandle
        id="mine"
        label="Resize"
        size={200}
        minSize={100}
        maxSize={300}
        onResize={noop}
      />
    ),
  },
  {
    part: 'burni-field',
    element: (
      <PinInput
        id="mine"
        label="Code"
        count={2}
        value={cells}
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-button',
    element: (
      <Popover
        id="mine"
        trigger="Range"
        title="Range"
      >
        One day
      </Popover>
    ),
  },
  {
    part: 'burni-progress-circular',
    element: (
      <ProgressCircular
        label="Upload"
        id="mine"
        value={40}
      />
    ),
  },
  {
    part: 'burni-progress',
    element: (
      <ProgressLinear
        label="Upload"
        id="mine"
        value={40}
      />
    ),
  },
  {
    part: 'burni-color-picker__trigger',
    element: (
      <ColorPicker
        id="mine"
        label="Accent"
        value="#0969da"
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-qr-code',
    element: (
      <QRCode
        id="mine"
        value="https://burni.dev"
        label="The site"
      />
    ),
  },
  {
    part: 'burni-rating-group',
    element: (
      <RatingGroup
        id="mine"
        label="Quality"
        value={3}
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-signature-pad',
    element: (
      <SignaturePad
        id="mine"
        label="Signature"
        value={[]}
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-scroll-area',
    element: <ScrollArea label="Log" id="mine">Long</ScrollArea>,
  },
  {
    part: 'burni-segmented',
    element: (
      <SegmentedControl
        id="mine"
        label="Range"
        options={options}
        value="day"
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-select',
    element: (
      <Select
        id="mine"
        label="Range"
        options={options}
        value="day"
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-slider',
    element: (
      <Slider
        id="mine"
        label="Density"
        value={40}
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-steps',
    element: <Steps id="mine" steps={sections} />,
  },
  {
    part: 'burni-switch-root',
    element: (
      <Switch
        id="mine"
        label="Daily"
        checked
        onCheckedChange={noop}
      />
    ),
  },
  {
    part: 'burni-table-of-contents',
    element: (
      <TableOfContents
        id="mine"
        items={[]}
      />
    ),
  },
  {
    part: 'burni-tabs',
    element: (
      <Tabs
        id="mine"
        label="Range"
        items={options}
        value="day"
        onValueChange={noop}
      >
        One day
      </Tabs>
    ),
  },
  {
    part: 'burni-timer',
    element: <Timer id="mine" label="Tea" />,
  },
  {
    part: 'burni-carousel',
    element: (
      <Carousel
        id="mine"
        label="Releases"
        items={[]}
      />
    ),
  },
  {
    part: 'burni-toggle-group',
    element: (
      <ToggleGroup
        id="mine"
        label="Range"
        items={options}
        value={[]}
        onValueChange={noop}
      />
    ),
  },
  {
    part: 'burni-tooltip',
    element: (
      <Tooltip
        id="mine"
        trigger="Save"
        content="Saves the file"
      />
    ),
  },
  {
    part: 'burni-tour',
    element: (
      <Tour
        id="mine"
        open
        steps={stops}
        onClose={noop}
      />
    ),
  },
];

describe('an id from the caller', () => {
  it.each(placed)('reaches $element.type.name', async ({ part, element }) => {
    render(element);

    // A tour opens a frame after it is asked to.
    await waitFor(() => {
      const holders = Array.from(document.querySelectorAll('#mine'));
      const names = holders
        .map((holder) => {
          return holder.classList.item(0);
        });

      expect(names).toStrictEqual([part]);
    });
  });
});
