import {
  accordionStyles,
  angleSliderStyles,
  barRowStyles,
  bottomNavigationStyles,
  buttonGroupStyles,
  buttonStyles,
  calendarStyles,
  cardStyles,
  checkboxStyles,
  clipboardStyles,
  code,
  codeBlockStyles,
  codeLineStyles,
  colorPickerStyles,
  contentSurface,
  dateInputStyles,
  datePickerStyles,
  dialogStyles,
  diffStyles,
  disclosureStyles,
  drawerStyles,
  fileUploadStyles,
  floatingPanelStyles,
  iconStyles,
  lensStyles,
  marqueeStyles,
  menuStyles,
  navigationMenuStyles,
  optionStyles,
  paginationStyles,
  paneDividerStyles,
  part,
  passwordInputStyles,
  popoverStyles,
  progressCircularStyles,
  progressLinearStyles,
  proseStyles,
  reset,
  resizeHandleStyles,
  scrollAreaStyles,
  selectStyles,
  sidebarStyles,
  signaturePadStyles,
  skeletonStyles,
  sliderStyles,
  spinnerStyles,
  stackStyles,
  type StyleArg,
  surface,
  tableOfContentsStyles,
  tabsStyles,
  tagsInputStyles,
  toastStyles,
  toggleStyles,
  track,
  turn,
} from '@burni-ui/design';
import { Accordion } from '@components/data-display/accordion/Accordion.tsx';
import { BarRow } from '@components/data-display/bar-row/BarRow.tsx';
import { CodeBlock } from '@components/data-display/code-block/CodeBlock.tsx';
import { CodeLine } from '@components/data-display/code-line/CodeLine.tsx';
import { Diff } from '@components/data-display/diff/Diff.tsx';
import { Disclosure } from '@components/data-display/disclosure/Disclosure.tsx';
import { EmptyState } from '@components/data-display/empty-state/EmptyState.tsx';
import { Marquee } from '@components/data-display/marquee/Marquee.tsx';
import { Prose, proseElements } from '@components/data-display/prose/Prose.tsx';
import { ProgressCircular } from '@components/feedback/progress-circular/ProgressCircular.tsx';
import { ProgressLinear } from '@components/feedback/progress-linear/ProgressLinear.tsx';
import { Skeleton } from '@components/feedback/skeleton/Skeleton.tsx';
import { Spinner } from '@components/feedback/spinner/Spinner.tsx';
import { ToastProvider, useToast } from '@components/feedback/toast/ToastProvider.tsx';
import { Button } from '@components/general/button/Button.tsx';
import { ButtonGroup } from '@components/general/button-group/ButtonGroup.tsx';
import { Clipboard } from '@components/general/clipboard/Clipboard.tsx';
import { Toggle } from '@components/general/toggle/Toggle.tsx';
import { AngleSlider } from '@components/inputs/angle-slider/AngleSlider.tsx';
import { Autocomplete } from '@components/inputs/autocomplete/Autocomplete.tsx';
import { Calendar } from '@components/inputs/calendar/Calendar.tsx';
import { Checkbox } from '@components/inputs/checkbox/Checkbox.tsx';
import { CheckboxGroup } from '@components/inputs/checkbox-group/CheckboxGroup.tsx';
import { ColorPicker } from '@components/inputs/color-picker/ColorPicker.tsx';
import { DateInput } from '@components/inputs/date-input/DateInput.tsx';
import { DatePicker } from '@components/inputs/date-picker/DatePicker.tsx';
import { FileUpload } from '@components/inputs/file-upload/FileUpload.tsx';
import { NativeSelect } from '@components/inputs/native-select/NativeSelect.tsx';
import { PasswordInput } from '@components/inputs/password-input/PasswordInput.tsx';
import { Select } from '@components/inputs/select/Select.tsx';
import { SignaturePad } from '@components/inputs/signature-pad/SignaturePad.tsx';
import { Slider } from '@components/inputs/slider/Slider.tsx';
import { Switch } from '@components/inputs/switch/Switch.tsx';
import { TagsInput } from '@components/inputs/tags-input/TagsInput.tsx';
import { TimePicker } from '@components/inputs/time-picker/TimePicker.tsx';
import { Icon } from '@components/internal/icons/Icon.tsx';
import { Card } from '@components/layout/card/Card.tsx';
import { Material, type MaterialProps } from '@components/layout/material/Material.tsx';
import { PaneDivider } from '@components/layout/pane-divider/PaneDivider.tsx';
import { ResizeHandle } from '@components/layout/resize-handle/ResizeHandle.tsx';
import { ScrollArea } from '@components/layout/scroll-area/ScrollArea.tsx';
import { Stack } from '@components/layout/stack/Stack.tsx';
import { BottomNavigation } from '@components/navigation/bottom-navigation/BottomNavigation.tsx';
import { Menu } from '@components/navigation/menu/Menu.tsx';
import { NavigationMenu } from '@components/navigation/navigation-menu/NavigationMenu.tsx';
import { Pagination } from '@components/navigation/pagination/Pagination.tsx';
import { Sidebar } from '@components/navigation/sidebar/Sidebar.tsx';
import { TableOfContents } from '@components/navigation/table-of-contents/TableOfContents.tsx';
import { Tabs } from '@components/navigation/tabs/Tabs.tsx';
import { Dialog } from '@components/overlays/dialog/Dialog.tsx';
import { Drawer } from '@components/overlays/drawer/Drawer.tsx';
import { FloatingPanel } from '@components/overlays/floating-panel/FloatingPanel.tsx';
import { HoverCard } from '@components/overlays/hover-card/HoverCard.tsx';
import { Popover } from '@components/overlays/popover/Popover.tsx';
import { Tooltip } from '@components/overlays/tooltip/Tooltip.tsx';
import { CalendarDate, type DateValue } from '@internationalized/date';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import type { FC, ReactElement } from 'react';

interface Drawing {
  readonly component: string;
  readonly look: string;
  readonly part: string;
  readonly wears: StyleArg;
  readonly asked: ReactElement;
  readonly earlier?: ReactElement | undefined;
  readonly before?: ReactElement | undefined;
  readonly within?: Omit<MaterialProps, 'children'>;
  readonly opens?: () => Promise<void>;
  readonly does?: (() => Promise<void>)
    | undefined;
}

interface Look extends Drawing {
  readonly otherwise?: ReactElement;
}

interface Chosen extends Drawing {
  readonly expected: readonly boolean[];
}

interface Days {
  readonly component: string;
  readonly look: string;
  readonly part: string;
  readonly wears: StyleArg;
  readonly asked: ReactElement;
  readonly opens?: () => Promise<void>;
  readonly expected: readonly string[];
}

const ignore = vi.fn();
const flat = { tier: 'flat' } as const;
const rightToLeft = { dir: 'rtl' } as const;
const views = [{ value: 'one', label: 'One' }, {
  value: 'two',
  label: 'Two',
  disabled: true,
}];
const pages = [{
  value: 'one',
  label: 'One',
  href: '/one',
  icon: '1',
}, {
  value: 'two',
  label: 'Two',
  href: '/two',
  icon: '2',
}];
const actions = [{
  value: 'one',
  label: 'One',
  group: 'First',
}, {
  value: 'two',
  label: 'Two',
  group: 'Second',
}];
const entries = [
  {
    value: 'docs',
    label: 'Docs',
    links: [{
      value: 'api',
      label: 'API',
      href: '/api',
      current: true,
    }, {
      value: 'guide',
      label: 'Guide',
      href: '/guide',
    }],
  },
  {
    value: 'news',
    label: 'News',
    links: [{
      value: 'old',
      label: 'Old',
      href: '/old',
    }],
  },
  {
    value: 'blog',
    label: 'Blog',
    href: '/blog',
    current: true,
  },
  {
    value: 'shop',
    label: 'Shop',
    href: '/shop',
  },
];
const sections = [
  { value: 'top', links: [{
    label: 'Home',
    href: '/',
    icon: '1',
    current: true,
  }, { label: 'Box', href: '/box' }] },
  {
    value: 'more',
    heading: 'More',
    links: [{ label: 'Help', href: '/help' }],
  },
];
const bareLinks = [{ value: 'top', links: [{ label: 'Box', href: '/box' }] }];
const headings = [{
  value: 'one',
  label: 'One',
  depth: 2,
}, {
  value: 'two',
  label: 'Two',
  depth: 2,
}];
const folds = [{
  value: 'one',
  summary: 'One',
  content: 'Body',
  meta: '3',
}, {
  value: 'two',
  summary: 'Two',
  content: 'Body',
  disabled: true,
}];
const opened = ['one'];
const plainBars = [{
  key: 'one',
  label: 'One',
  value: 3,
}];
const trailingBars = [{
  key: 'one',
  label: 'One',
  value: 3,
}, {
  key: 'two',
  label: 'Two',
  value: 3,
  trailing: 'y',
}];
const first = [1];
const second = [2];
const third = [3];
const hunks = [
  {
    file: 'a.ts',
    oldStart: 1,
    newStart: 1,
    lines: [
      '-a',
      '+b',
      ' c',
    ],
  },
  {
    file: 'a.ts',
    oldStart: 9,
    newStart: 9,
    lines: [' d'],
  },
];
const moving = [{ id: 'one', content: 'One' }];
const panes = [{
  id: 'one',
  content: 'One',
  collapsible: true,
}, { id: 'two', content: 'Two' }];
const shutFirst = [0, 100];
const viewport = {};

const CODE = 'a\nb\nc\nd';
const TALL = '9rem';

const oneAction = [{ value: 'one', label: 'One' }];
const branching = [{
  value: 'one',
  label: 'One',
  items: [{ value: 'two', label: 'Two' }],
}];
const destroying = [{
  value: 'one',
  label: 'One',
  intent: 'destructive' as const,
}];
const barredAction = [{
  value: 'one',
  label: 'One',
  disabled: true,
}];

const Pusher: FC = () => {
  const toast = useToast();

  return (
    <button
      type="button"
      onClick={() => {
        toast.push({ text: 'Saved' });
      }}
    >
      Push
    </button>
  );
};

const options = [{ value: 'one', label: 'One' }, { value: 'two', label: 'Two' }];
const files = [new File(['x'], 'notes.txt')];
const day = new CalendarDate(2026, 5, 6);
const days = [day];
const firstOfMay = new CalendarDate(2026, 5, 1);
const lateDays = [new CalendarDate(2026, 12, 6)];
const span = [day, new CalendarDate(2026, 5, 9)];

const closedDay = (date: DateValue): boolean => {
  return date.day === 7;
};

const none: readonly File[] = [];
const strokes = ['M0 0 L9 9'];
const blank: readonly string[] = [];

const nextFrame = (): Promise<unknown> => {
  return new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });
};

const clickButton = async (): Promise<void> => {
  const [opener] = screen.getAllByRole('button');

  await userEvent.click(opener ?? document.body);
};

const clickLink = async (): Promise<void> => {
  const [opener] = screen.getAllByRole('link');

  await userEvent.click(opener ?? document.body);
};

const clickCombobox = async (): Promise<void> => {
  await userEvent.click(screen.getByRole('combobox'));
};

const partOf = (name: string, nth = 0): Element => {
  return document.querySelectorAll(`.burni-${name}`)[nth] ?? document.body;
};

const clickNamed = (name: string) => {
  return async (): Promise<void> => {
    await userEvent.click(screen.getByRole('button', { name }));
  };
};

const clickTitle = async (): Promise<void> => {
  await userEvent.click(partOf('calendar__title'));
};

const hold = (name: string, nth = 0) => {
  return async (): Promise<void> => {
    await userEvent.pointer([
      {
        keys: '[MouseLeft>]',
        target: partOf(name, nth),
        coords: { clientX: 20, clientY: 20 },
      },
      { coords: { clientX: 40, clientY: 30 } },
    ]);
  };
};

const dragOver = async (): Promise<void> => {
  fireEvent.dragOver(partOf('file-upload__zone'), {
    dataTransfer: { items: [{ kind: 'file', type: '' }], types: ['Files'] },
  });

  await act(nextFrame);
};

const offer = async (): Promise<void> => {
  const picker = document.querySelector<HTMLInputElement>('input[type="file"]');

  await userEvent.upload(picker ?? document.body, new File(['long'], 'long.txt'));
};

const looks: readonly Look[] = [
  {
    component: 'BottomNavigation',
    look: 'a flat look',
    part: 'bottom-navigation',
    wears: surface.flat,
    asked: (
      <BottomNavigation
        items={pages}
        label="Main"
        current="/one"
      />
    ),
    within: flat,
  },
  {
    component: 'Menu',
    look: 'flat separators',
    part: 'menu__separator',
    wears: menuStyles.separatorFlat,
    asked: (
      <Menu
        items={actions}
        onSelect={ignore}
        trigger="More"
      />
    ),
    within: flat,
    opens: clickButton,
  },
  {
    component: 'Menu',
    look: 'a corner to the other side from the right',
    part: 'menu',
    wears: surface.cornerRtl,
    asked: (
      <Menu
        items={oneAction}
        onSelect={ignore}
        trigger="More"
      />
    ),
    within: rightToLeft,
    opens: clickButton,
  },
  {
    component: 'Menu',
    look: 'a chevron the other way from the right',
    part: 'menu__into',
    wears: menuStyles.intoRtl,
    asked: (
      <Menu
        items={branching}
        onSelect={ignore}
        trigger="More"
      />
    ),
    within: rightToLeft,
    opens: clickButton,
  },
  {
    component: 'NavigationMenu',
    look: 'a panel from the right',
    part: 'navigation-menu__panel',
    wears: navigationMenuStyles.contentRtl,
    asked: (<NavigationMenu items={entries} label="Main" />),
    within: rightToLeft,
  },
  {
    component: 'Sidebar',
    look: 'a narrow shape once folded',
    part: 'sidebar',
    wears: sidebarStyles.rootCollapsed,
    asked: (
      <Sidebar
        groups={sections}
        label="Main"
        collapsed
      />
    ),
    otherwise: (<Sidebar groups={sections} label="Main" />),
  },
  {
    component: 'Sidebar',
    look: 'rules once folded',
    part: 'sidebar__group',
    wears: sidebarStyles.ruleShown,
    asked: (
      <Sidebar
        groups={sections}
        label="Main"
        collapsed
      />
    ),
    otherwise: (<Sidebar groups={sections} label="Main" />),
  },
  {
    component: 'Sidebar',
    look: 'no heading to see once folded',
    part: 'sidebar__heading',
    wears: sidebarStyles.faded,
    asked: (
      <Sidebar
        groups={sections}
        label="Main"
        collapsed
      />
    ),
    otherwise: (<Sidebar groups={sections} label="Main" />),
  },
  {
    component: 'Sidebar',
    look: 'no label to see once folded',
    part: 'sidebar__label',
    wears: sidebarStyles.faded,
    asked: (
      <Sidebar
        groups={sections}
        label="Main"
        collapsed
      />
    ),
    otherwise: (<Sidebar groups={sections} label="Main" />),
  },
  {
    component: 'Sidebar',
    look: 'labels out of the flow once folded',
    part: 'sidebar__label',
    wears: sidebarStyles.labelFaded,
    asked: (
      <Sidebar
        groups={sections}
        label="Main"
        collapsed
      />
    ),
    otherwise: (<Sidebar groups={sections} label="Main" />),
  },
  {
    component: 'Sidebar',
    look: 'letters over the labels where no link has an icon',
    part: 'sidebar__icon',
    wears: sidebarStyles.iconOver,
    asked: (<Sidebar groups={bareLinks} label="Main" />),
    otherwise: (<Sidebar groups={sections} label="Main" />),
  },
  {
    component: 'Tabs',
    look: 'a column where asked',
    part: 'tabs',
    wears: tabsStyles.rootVertical,
    asked: (
      <Tabs
        items={views}
        value="one"
        onValueChange={ignore}
        label="Views"
        orientation="vertical"
      >
        Body
      </Tabs>
    ),
    otherwise: (
      <Tabs
        items={views}
        value="one"
        onValueChange={ignore}
        label="Views"
      >
        Body
      </Tabs>
    ),
  },
  {
    component: 'Tabs',
    look: 'a column where asked',
    part: 'tabs__list',
    wears: track.rootVertical,
    asked: (
      <Tabs
        items={views}
        value="one"
        onValueChange={ignore}
        label="Views"
        orientation="vertical"
      >
        Body
      </Tabs>
    ),
    otherwise: (
      <Tabs
        items={views}
        value="one"
        onValueChange={ignore}
        label="Views"
      >
        Body
      </Tabs>
    ),
  },
  {
    component: 'Tabs',
    look: 'a column where asked',
    part: 'tabs__indicator',
    wears: track.markerVertical,
    asked: (
      <Tabs
        items={views}
        value="one"
        onValueChange={ignore}
        label="Views"
        orientation="vertical"
      >
        Body
      </Tabs>
    ),
    otherwise: (
      <Tabs
        items={views}
        value="one"
        onValueChange={ignore}
        label="Views"
      >
        Body
      </Tabs>
    ),
  },
  {
    component: 'Tabs',
    look: 'a flat look',
    part: 'tabs__indicator',
    wears: track.markerFlat,
    asked: (
      <Tabs
        items={views}
        value="one"
        onValueChange={ignore}
        label="Views"
      >
        Body
      </Tabs>
    ),
    within: flat,
  },
  {
    component: 'Accordion',
    look: 'a row where asked',
    part: 'accordion',
    wears: accordionStyles.rootHorizontal,
    asked: (<Accordion items={folds} orientation="horizontal" />),
    otherwise: (<Accordion items={folds} defaultValue={opened} />),
  },
  {
    component: 'Accordion',
    look: 'a row where asked',
    part: 'accordion__item',
    wears: accordionStyles.itemHorizontal,
    asked: (<Accordion items={folds} orientation="horizontal" />),
    otherwise: (<Accordion items={folds} defaultValue={opened} />),
  },
  {
    component: 'BarRow',
    look: 'room for what trails',
    part: 'bars',
    wears: barRowStyles.listTrailing,
    asked: (
      <BarRow
        label="Cost"
        rows={trailingBars}
        formatValue={String}
      />
    ),
    otherwise: (
      <BarRow
        label="Cost"
        rows={plainBars}
        formatValue={String}
      />
    ),
  },
  {
    component: 'CodeBlock',
    look: 'a bare look without a language',
    part: 'code-block__line',
    wears: codeBlockStyles.lineBare,
    asked: (<CodeBlock code={CODE} />),
    otherwise: (
      <CodeBlock
        code={CODE}
        language="ts"
        addedLines={first}
        removedLines={second}
        highlightLines={third}
      />
    ),
  },
  {
    component: 'CodeBlock',
    look: 'a bare look without a language',
    part: 'code-block__head',
    wears: codeBlockStyles.headBare,
    asked: (<CodeBlock code={CODE} />),
    otherwise: (
      <CodeBlock
        code={CODE}
        language="ts"
        addedLines={first}
        removedLines={second}
        highlightLines={third}
      />
    ),
  },
  {
    component: 'CodeBlock',
    look: 'a bare look without a language',
    part: 'code-block__copy',
    wears: codeBlockStyles.copyBare,
    asked: (<CodeBlock code={CODE} />),
    otherwise: (
      <CodeBlock
        code={CODE}
        language="ts"
        addedLines={first}
        removedLines={second}
        highlightLines={third}
      />
    ),
  },
  {
    component: 'CodeBlock',
    look: 'a bound on its height',
    part: 'code-block__body',
    wears: codeBlockStyles.bound(TALL),
    asked: (<CodeBlock code={CODE} maxHeight={TALL} />),
    otherwise: (<CodeBlock code={CODE} />),
  },
  {
    component: 'CodeLine',
    look: 'a bound on its height',
    part: 'code-line__text',
    wears: codeLineStyles.bound(TALL),
    asked: (<CodeLine text="let a = 1;" maxHeight={TALL} />),
    otherwise: (<CodeLine text="let a = 1;" />),
  },
  {
    component: 'Disclosure',
    look: 'a small look where asked',
    part: 'disclosure__body',
    wears: disclosureStyles.bodySm,
    asked: (<Disclosure summary="Calls" size="sm">Body</Disclosure>),
    otherwise: (<Disclosure summary="Calls">Body</Disclosure>),
  },
  {
    component: 'Disclosure',
    look: 'a small look where asked',
    part: 'disclosure__trigger',
    wears: disclosureStyles.triggerSm,
    asked: (<Disclosure summary="Calls" size="sm">Body</Disclosure>),
    otherwise: (<Disclosure summary="Calls">Body</Disclosure>),
  },
  {
    component: 'Disclosure',
    look: 'its whole width where small with something at its end',
    part: 'disclosure__trigger',
    wears: disclosureStyles.triggerSmFill,
    asked: (
      <Disclosure
        summary="Calls"
        size="sm"
        meta="3"
      >
        Body
      </Disclosure>
    ),
    otherwise: (<Disclosure summary="Calls" size="sm">Body</Disclosure>),
  },
  {
    component: 'Disclosure',
    look: 'no such width at its full size',
    part: 'disclosure__trigger',
    wears: disclosureStyles.triggerSmFill,
    asked: (
      <Disclosure
        summary="Calls"
        size="sm"
        meta="3"
      >
        Body
      </Disclosure>
    ),
    otherwise: (<Disclosure summary="Calls" meta="3">Body</Disclosure>),
  },
  {
    component: 'Disclosure',
    look: 'its mark to the far end',
    part: 'disclosure__mark',
    wears: disclosureStyles.markPushed,
    asked: (<Disclosure summary="Calls">Body</Disclosure>),
    otherwise: (<Disclosure summary="Calls" meta="3">Body</Disclosure>),
  },
  {
    component: 'Disclosure',
    look: 'its mark at the near end where small',
    part: 'disclosure__mark',
    wears: disclosureStyles.markPushed,
    asked: (<Disclosure summary="Calls">Body</Disclosure>),
    otherwise: (<Disclosure summary="Calls" size="sm">Body</Disclosure>),
  },
  {
    component: 'Disclosure',
    look: 'its mark a turn once open',
    part: 'disclosure__mark',
    wears: disclosureStyles.markOpen,
    asked: (<Disclosure summary="Calls" defaultOpen>Body</Disclosure>),
    otherwise: (<Disclosure summary="Calls">Body</Disclosure>),
  },
  {
    component: 'Disclosure',
    look: 'a mark that stands still where asked',
    part: 'disclosure__mark',
    wears: disclosureStyles.markStaticOverride,
    asked: (
      <Disclosure
        summary="Calls"
        defaultOpen
        markStatic
      >
        Body
      </Disclosure>
    ),
    otherwise: (<Disclosure summary="Calls" defaultOpen>Body</Disclosure>),
  },
  {
    component: 'EmptyState',
    look: 'a flat look',
    part: 'empty-state__mark',
    wears: contentSurface.flat,
    asked: (<EmptyState title="Nothing" icon="0" />),
    within: flat,
  },
  {
    component: 'Marquee',
    look: 'a stop where asked',
    part: 'marquee__content',
    wears: marqueeStyles.paused,
    asked: (
      <Marquee
        items={moving}
        label="Logos"
        paused
      />
    ),
    otherwise: (<Marquee items={moving} label="Logos" />),
  },
  {
    component: 'Prose',
    look: 'no mark to an item that is a task',
    part: 'prose__li',
    wears: proseStyles.task,
    asked: (<Prose><proseElements.li className="task-list-item">One</proseElements.li></Prose>),
    otherwise: (<Prose><proseElements.li>One</proseElements.li></Prose>),
  },
  {
    component: 'Prose',
    look: 'no heading to see where Markdown hides it',
    part: 'prose__h2',
    wears: reset.srOnly,
    asked: (<Prose><proseElements.h2 className="sr-only">One</proseElements.h2></Prose>),
    otherwise: (<Prose><proseElements.h2>One</proseElements.h2></Prose>),
  },
  {
    component: 'ProgressCircular',
    look: 'a turning look while the end is unknown',
    part: 'progress-circular__circle',
    wears: progressCircularStyles.circleBusy,
    asked: (<ProgressCircular value={null} label="Upload" />),
    otherwise: (<ProgressCircular value={40} label="Upload" />),
  },
  {
    component: 'ProgressCircular',
    look: 'a look of its own once done',
    part: 'progress-circular__range',
    wears: progressCircularStyles.rangeComplete,
    asked: (<ProgressCircular value={100} label="Upload" />),
    otherwise: (<ProgressCircular value={40} label="Upload" />),
  },
  {
    component: 'ProgressLinear',
    look: 'a head over the bar',
    part: 'progress__head',
    wears: progressLinearStyles.head,
    asked: (<ProgressLinear value={40} label="Upload" />),
    otherwise: (
      <ProgressLinear
        value={40}
        label="Upload"
        hideLabel
      />
    ),
  },
  {
    component: 'ProgressLinear',
    look: 'no head to see where nothing is in it',
    part: 'progress__head',
    wears: reset.srOnly,
    asked: (
      <ProgressLinear
        value={40}
        label="Upload"
        hideLabel
      />
    ),
    otherwise: (<ProgressLinear value={40} label="Upload" />),
  },
  {
    component: 'ProgressLinear',
    look: 'a value to see where only the label is hidden',
    part: 'progress__head',
    wears: reset.srOnly,
    asked: (
      <ProgressLinear
        value={40}
        label="Upload"
        hideLabel
      />
    ),
    otherwise: (
      <ProgressLinear
        value={40}
        label="Upload"
        hideLabel
        showValue
      />
    ),
  },
  {
    component: 'ProgressLinear',
    look: 'no label to see where hidden',
    part: 'progress__label',
    wears: reset.srOnly,
    asked: (
      <ProgressLinear
        value={40}
        label="Upload"
        hideLabel
      />
    ),
    otherwise: (<ProgressLinear value={40} label="Upload" />),
  },
  {
    component: 'ProgressLinear',
    look: 'a column where asked',
    part: 'progress',
    wears: progressLinearStyles.rootVertical,
    asked: (
      <ProgressLinear
        value={40}
        label="Upload"
        orientation="vertical"
      />
    ),
    otherwise: (<ProgressLinear value={40} label="Upload" />),
  },
  {
    component: 'ProgressLinear',
    look: 'a column where asked',
    part: 'progress__track',
    wears: progressLinearStyles.trackVertical,
    asked: (
      <ProgressLinear
        value={40}
        label="Upload"
        orientation="vertical"
      />
    ),
    otherwise: (<ProgressLinear value={40} label="Upload" />),
  },
  {
    component: 'ProgressLinear',
    look: 'a column where asked',
    part: 'progress__range',
    wears: progressLinearStyles.rangeVertical,
    asked: (
      <ProgressLinear
        value={40}
        label="Upload"
        orientation="vertical"
      />
    ),
    otherwise: (<ProgressLinear value={40} label="Upload" />),
  },
  {
    component: 'ProgressLinear',
    look: 'a moving look while the end is unknown',
    part: 'progress__range',
    wears: progressLinearStyles.rangeBusy,
    asked: (<ProgressLinear value={null} label="Upload" />),
    otherwise: (<ProgressLinear value={40} label="Upload" />),
  },
  {
    component: 'ProgressLinear',
    look: 'a moving look from the right',
    part: 'progress__range',
    wears: progressLinearStyles.rangeBusyRtl,
    asked: (<ProgressLinear value={null} label="Upload" />),
    within: rightToLeft,
  },
  {
    component: 'ProgressLinear',
    look: 'a moving look up a column',
    part: 'progress__range',
    wears: progressLinearStyles.rangeBusyVertical,
    asked: (
      <ProgressLinear
        value={null}
        label="Upload"
        orientation="vertical"
      />
    ),
    otherwise: (<ProgressLinear value={null} label="Upload" />),
  },
  {
    component: 'ProgressLinear',
    look: 'a look of its own once done',
    part: 'progress__range',
    wears: progressLinearStyles.complete,
    asked: (<ProgressLinear value={100} label="Upload" />),
    otherwise: (<ProgressLinear value={40} label="Upload" />),
  },
  {
    component: 'Skeleton',
    look: 'a round look where asked',
    part: 'skeleton',
    wears: skeletonStyles.round,
    asked: (<Skeleton round />),
    otherwise: (<Skeleton />),
  },
  {
    component: 'Spinner',
    look: 'a size where asked',
    part: 'spinner',
    wears: spinnerStyles.lg,
    asked: (<Spinner size="lg" />),
    otherwise: (<Spinner />),
  },
  {
    component: 'Spinner',
    look: 'room for what it holds',
    part: 'spinner',
    wears: spinnerStyles.hosting,
    asked: (<Spinner>Words</Spinner>),
    otherwise: (<Spinner />),
  },
  {
    component: 'Card',
    look: 'a flat look',
    part: 'card',
    wears: cardStyles.flat,
    asked: (<Card>Words</Card>),
    within: flat,
  },
  {
    component: 'Card',
    look: 'a raise where it leads somewhere',
    part: 'card',
    wears: cardStyles.interactive,
    asked: (<Card href="/plan">Words</Card>),
    otherwise: (<Card>Words</Card>),
  },
  {
    component: 'Card',
    look: 'a raise where it does something',
    part: 'card',
    wears: cardStyles.interactive,
    asked: (<Card onClick={ignore}>Words</Card>),
    otherwise: (<Card>Words</Card>),
  },
  {
    component: 'Card',
    look: 'the shape of a button where it does something',
    part: 'card',
    wears: cardStyles.button,
    asked: (<Card onClick={ignore}>Words</Card>),
    otherwise: (<Card>Words</Card>),
  },
  {
    component: 'Card',
    look: 'the shape of a link where it leads somewhere',
    part: 'card',
    wears: cardStyles.button,
    asked: (<Card onClick={ignore}>Words</Card>),
    otherwise: (<Card href="/plan" onClick={ignore}>Words</Card>),
  },
  {
    component: 'Card',
    look: 'a flat raise',
    part: 'card',
    wears: cardStyles.interactiveFlat,
    asked: (<Card href="/plan">Words</Card>),
    within: flat,
  },
  {
    component: 'Card',
    look: 'a dim look while disabled',
    part: 'card',
    wears: cardStyles.disabled,
    asked: (<Card onClick={ignore} disabled>Words</Card>),
    otherwise: (<Card onClick={ignore}>Words</Card>),
  },
  {
    component: 'ResizeHandle',
    look: 'a dim look while disabled',
    part: 'resize-handle',
    wears: resizeHandleStyles.disabled,
    asked: (
      <ResizeHandle
        label="Width"
        size={200}
        minSize={100}
        maxSize={300}
        onResize={ignore}
        disabled
      />
    ),
    otherwise: (
      <ResizeHandle
        label="Width"
        size={200}
        minSize={100}
        maxSize={300}
        onResize={ignore}
      />
    ),
  },
  {
    component: 'ScrollArea',
    look: 'a ring of its own where nobody else brings one',
    part: 'scroll-area__viewport',
    wears: reset.focusRing,
    asked: (<ScrollArea label="Log">Words</ScrollArea>),
    otherwise: (<ScrollArea viewportProps={viewport}>Words</ScrollArea>),
  },
  {
    component: 'ScrollArea',
    look: 'soft edges where nobody else brings one',
    part: 'scroll-area__viewport',
    wears: scrollAreaStyles.edges,
    asked: (<ScrollArea label="Log">Words</ScrollArea>),
    otherwise: (<ScrollArea viewportProps={viewport}>Words</ScrollArea>),
  },
  {
    component: 'ScrollArea',
    look: 'room around its words where nobody else brings one',
    part: 'scroll-area__content',
    wears: scrollAreaStyles.content,
    asked: (<ScrollArea label="Log">Words</ScrollArea>),
    otherwise: (<ScrollArea viewportProps={viewport}>Words</ScrollArea>),
  },
  {
    component: 'ScrollArea',
    look: 'soft edges from the right',
    part: 'scroll-area__viewport',
    wears: scrollAreaStyles.edgesRtl,
    asked: (<ScrollArea label="Log">Words</ScrollArea>),
    within: rightToLeft,
  },
  {
    component: 'Stack',
    look: 'a row where asked',
    part: 'stack',
    wears: stackStyles.row,
    asked: (<Stack direction="row">Words</Stack>),
    otherwise: (<Stack>Words</Stack>),
  },
  {
    component: 'Stack',
    look: 'more than one line where a row may wrap',
    part: 'stack',
    wears: stackStyles.wrap,
    asked: (<Stack direction="row" wrap>Words</Stack>),
    otherwise: (<Stack direction="row">Words</Stack>),
  },
  {
    component: 'Stack',
    look: 'one line where a column may wrap',
    part: 'stack',
    wears: stackStyles.wrap,
    asked: (<Stack direction="row" wrap>Words</Stack>),
    otherwise: (<Stack wrap>Words</Stack>),
  },
  {
    component: 'Stack',
    look: 'a row with its parts centred',
    part: 'stack',
    wears: stackStyles.center,
    asked: (<Stack direction="row">Words</Stack>),
    otherwise: (<Stack>Words</Stack>),
  },
  {
    component: 'Stack',
    look: 'a column with its parts stretched',
    part: 'stack',
    wears: stackStyles.stretch,
    asked: (<Stack>Words</Stack>),
    otherwise: (<Stack direction="row">Words</Stack>),
  },
  {
    component: 'Stack',
    look: 'the alignment asked for',
    part: 'stack',
    wears: stackStyles.end,
    asked: (<Stack align="end">Words</Stack>),
    otherwise: (<Stack>Words</Stack>),
  },
  {
    component: 'ButtonGroup',
    look: 'a column where asked',
    part: 'button-group',
    wears: buttonGroupStyles.vertical,
    asked: (<ButtonGroup label="Edit" orientation="vertical">Cut</ButtonGroup>),
    otherwise: (<ButtonGroup label="Edit">Cut</ButtonGroup>),
  },
  {
    component: 'Button',
    look: 'a raise where subtle',
    part: 'button',
    wears: buttonStyles.raised,
    asked: (<Button variant="subtle">Save</Button>),
    otherwise: (<Button variant="ghost">Save</Button>),
  },
  {
    component: 'Button',
    look: 'a raise where primary',
    part: 'button',
    wears: buttonStyles.raised,
    asked: (<Button variant="primary">Save</Button>),
    otherwise: (<Button variant="ghost">Save</Button>),
  },
  {
    component: 'Button',
    look: 'a raise where destructive',
    part: 'button',
    wears: buttonStyles.raised,
    asked: (<Button variant="destructive">Save</Button>),
    otherwise: (<Button variant="ghost">Save</Button>),
  },
  {
    component: 'Button',
    look: 'a warning color where a ghost destroys',
    part: 'button',
    wears: buttonStyles.ghostDestructive,
    asked: (<Button variant="ghost" intent="destructive">Save</Button>),
    otherwise: (<Button variant="ghost">Save</Button>),
  },
  {
    component: 'Button',
    look: 'no second warning where it is raised',
    part: 'button',
    wears: buttonStyles.ghostDestructive,
    asked: (<Button variant="ghost" intent="destructive">Save</Button>),
    otherwise: (<Button variant="subtle" intent="destructive">Save</Button>),
  },
  {
    component: 'Button',
    look: 'a flat look',
    part: 'button',
    wears: buttonStyles.flatBase,
    asked: (<Button>Save</Button>),
    within: flat,
  },
  {
    component: 'Button',
    look: 'a flat look where subtle',
    part: 'button',
    wears: buttonStyles.flatSubtle,
    asked: (<Button variant="subtle">Save</Button>),
    within: flat,
  },
  {
    component: 'Button',
    look: 'a flat look where primary',
    part: 'button',
    wears: buttonStyles.flatPrimary,
    asked: (<Button variant="primary">Save</Button>),
    within: flat,
  },
  {
    component: 'Button',
    look: 'a flat look where destructive',
    part: 'button',
    wears: buttonStyles.flatDestructive,
    asked: (<Button variant="destructive">Save</Button>),
    within: flat,
  },
  {
    component: 'Button',
    look: 'a flat look where ghost',
    part: 'button',
    wears: buttonStyles.flatGhost,
    asked: (<Button variant="ghost">Save</Button>),
    within: flat,
  },
  {
    component: 'Button',
    look: 'a dim look while busy',
    part: 'button',
    wears: buttonStyles.disabled,
    asked: (<Button busy>Save</Button>),
    otherwise: (<Button>Save</Button>),
  },
  {
    component: 'Button',
    look: 'no label to see while busy',
    part: 'button__label',
    wears: buttonStyles.busyHidden,
    asked: (<Button busy>Save</Button>),
    otherwise: (<Button>Save</Button>),
  },
  {
    component: 'Button',
    look: 'a spinner that arrives as it turns busy',
    part: 'button__busy',
    wears: buttonStyles.busyEnter,
    asked: (<Button busy>Save</Button>),
    otherwise: (<Button busy>Save</Button>),
    before: (<Button>Save</Button>),
  },
  {
    component: 'Button',
    look: 'a spinner that fades once it is done',
    part: 'button__busy',
    wears: buttonStyles.busyLeft,
    asked: (<Button>Save</Button>),
    otherwise: (<Button busy>Save</Button>),
    before: (<Button busy>Save</Button>),
  },
  {
    component: 'Toggle',
    look: 'a dim look while disabled',
    part: 'toggle',
    wears: toggleStyles.disabled,
    asked: (
      <Toggle
        pressed
        onPressedChange={ignore}
        label="Bold"
        disabled
      />
    ),
    otherwise: (
      <Toggle
        pressed
        onPressedChange={ignore}
        label="Bold"
      />
    ),
  },
  {
    component: 'Toggle',
    look: 'a raise only on glass',
    part: 'toggle',
    wears: toggleStyles.root,
    asked: (
      <Toggle
        pressed
        onPressedChange={ignore}
        label="Bold"
      />
    ),
    otherwise: (
      <Material tier="flat">
        <Toggle
          pressed
          onPressedChange={ignore}
          label="Bold"
        />
      </Material>
    ),
  },
  {
    component: 'Dialog',
    look: 'a tall shape where asked',
    part: 'dialog',
    wears: dialogStyles.tall,
    asked: (
      <Dialog
        open
        variant="tall"
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Dialog>
    ),
    otherwise: (
      <Dialog
        open
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Dialog>
    ),
  },
  {
    component: 'Dialog',
    look: 'a tall shape where asked',
    part: 'dialog__head',
    wears: dialogStyles.headTall,
    asked: (
      <Dialog
        open
        variant="tall"
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Dialog>
    ),
    otherwise: (
      <Dialog
        open
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Dialog>
    ),
  },
  {
    component: 'Dialog',
    look: 'a tall shape where asked',
    part: 'dialog__foot',
    wears: dialogStyles.footTall,
    asked: (
      <Dialog
        open
        variant="tall"
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Dialog>
    ),
    otherwise: (
      <Dialog
        open
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Dialog>
    ),
  },
  {
    component: 'Dialog',
    look: 'no title to see where hidden',
    part: 'dialog__title',
    wears: reset.srOnly,
    asked: (
      <Dialog
        open
        hideTitle
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Dialog>
    ),
    otherwise: (
      <Dialog
        open
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Dialog>
    ),
  },
  {
    component: 'Dialog',
    look: 'a scrim while open',
    part: 'dialog__scrim',
    wears: dialogStyles.scrimOpen,
    asked: (
      <Dialog
        open
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Dialog>
    ),
    otherwise: (
      <Dialog
        open={false}
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Dialog>
    ),
  },
  {
    component: 'Dialog',
    look: 'a flat look',
    part: 'dialog',
    wears: surface.flat,
    asked: (
      <Dialog
        open
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Dialog>
    ),
    within: flat,
  },
  {
    component: 'Drawer',
    look: 'a place on the page while open',
    part: 'drawer__positioner',
    wears: drawerStyles.positionerOpen,
    asked: (
      <Drawer
        open
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Drawer>
    ),
    otherwise: (
      <Drawer
        open={false}
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Drawer>
    ),
  },
  {
    component: 'Drawer',
    look: 'a scrim that clears as it closes',
    part: 'drawer__scrim',
    wears: drawerStyles.scrimLeaving,
    asked: (
      <Drawer
        open={false}
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Drawer>
    ),
    otherwise: (
      <Drawer
        open
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Drawer>
    ),
    before: (
      <Drawer
        open
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Drawer>
    ),
    earlier: (
      <Drawer
        open={false}
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Drawer>
    ),
  },
  {
    component: 'Drawer',
    look: 'the shape of a sheet at the top',
    part: 'drawer',
    wears: drawerStyles.sheet,
    asked: (
      <Drawer
        open
        side="top"
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Drawer>
    ),
    otherwise: (
      <Drawer
        open
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Drawer>
    ),
  },
  {
    component: 'Drawer',
    look: 'the shape of a sheet at the bottom',
    part: 'drawer',
    wears: drawerStyles.sheet,
    asked: (
      <Drawer
        open
        side="bottom"
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Drawer>
    ),
    otherwise: (
      <Drawer
        open
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Drawer>
    ),
  },
  {
    component: 'Drawer',
    look: 'no title to see where hidden',
    part: 'drawer__title',
    wears: reset.srOnly,
    asked: (
      <Drawer
        open
        hideTitle
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Drawer>
    ),
    otherwise: (
      <Drawer
        open
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Drawer>
    ),
  },
  {
    component: 'Drawer',
    look: 'a flat look',
    part: 'drawer',
    wears: surface.flat,
    asked: (
      <Drawer
        open
        onClose={ignore}
        title="Plan"
        footer="Done"
      >
        Words
      </Drawer>
    ),
    within: flat,
  },
  {
    component: 'FloatingPanel',
    look: 'a place on the page while open',
    part: 'floating-panel',
    wears: floatingPanelStyles.open,
    asked: (
      <FloatingPanel
        open
        onClose={ignore}
        title="Plan"
      >
        Words
      </FloatingPanel>
    ),
    otherwise: (
      <FloatingPanel
        open={false}
        onClose={ignore}
        title="Plan"
      >
        Words
      </FloatingPanel>
    ),
    before: (
      <FloatingPanel
        open
        onClose={ignore}
        title="Plan"
      >
        Words
      </FloatingPanel>
    ),
  },
  {
    component: 'FloatingPanel',
    look: 'a way out as it closes',
    part: 'floating-panel',
    wears: surface.leaving,
    asked: (
      <FloatingPanel
        open={false}
        onClose={ignore}
        title="Plan"
      >
        Words
      </FloatingPanel>
    ),
    otherwise: (
      <FloatingPanel
        open
        onClose={ignore}
        title="Plan"
      >
        Words
      </FloatingPanel>
    ),
    before: (
      <FloatingPanel
        open
        onClose={ignore}
        title="Plan"
      >
        Words
      </FloatingPanel>
    ),
    earlier: (
      <FloatingPanel
        open={false}
        onClose={ignore}
        title="Plan"
      >
        Words
      </FloatingPanel>
    ),
  },
  {
    component: 'FloatingPanel',
    look: 'a flat look',
    part: 'floating-panel',
    wears: surface.flat,
    asked: (
      <FloatingPanel
        open
        onClose={ignore}
        title="Plan"
      >
        Words
      </FloatingPanel>
    ),
    within: flat,
  },
  {
    component: 'Popover',
    look: 'room at its top where the title is hidden',
    part: 'popover',
    wears: popoverStyles.headless,
    asked: (
      <Popover
        trigger="Filter"
        hideTitle
        title="Plan"
      >
        Words
      </Popover>
    ),
    otherwise: (<Popover trigger="Filter" title="Plan">Words</Popover>),
  },
  {
    component: 'Popover',
    look: 'no title to see where the title is hidden',
    part: 'popover__title',
    wears: reset.srOnly,
    asked: (
      <Popover
        trigger="Filter"
        hideTitle
        title="Plan"
      >
        Words
      </Popover>
    ),
    otherwise: (<Popover trigger="Filter" title="Plan">Words</Popover>),
  },
  {
    component: 'Popover',
    look: 'no head to see where the title is hidden',
    part: 'popover__head',
    wears: popoverStyles.headHidden,
    asked: (
      <Popover
        trigger="Filter"
        hideTitle
        title="Plan"
      >
        Words
      </Popover>
    ),
    otherwise: (<Popover trigger="Filter" title="Plan">Words</Popover>),
  },
  {
    component: 'Popover',
    look: 'a flat arrow',
    part: 'popup__arrow',
    wears: surface.arrowFlat,
    asked: (<Popover trigger="Filter" title="Plan">Words</Popover>),
    within: flat,
    opens: clickButton,
  },
  {
    component: 'Popover',
    look: 'a flat tip',
    part: 'popup__arrow-tip',
    wears: surface.arrowTipFlat,
    asked: (<Popover trigger="Filter" title="Plan">Words</Popover>),
    within: flat,
    opens: clickButton,
  },
  {
    component: 'Slider',
    look: 'a look of its own while held',
    part: 'slider',
    wears: lensStyles.controlHeld,
    asked: (
      <Slider
        value={40}
        onValueChange={ignore}
        label="Volume"
      />
    ),
    otherwise: (
      <Slider
        value={40}
        onValueChange={ignore}
        label="Volume"
      />
    ),
    does: hold('slider__thumb'),
  },
  {
    component: 'AngleSlider',
    look: 'a look of its own while held',
    part: 'angle-slider',
    wears: lensStyles.controlHeld,
    asked: (
      <AngleSlider
        value={90}
        onValueChange={ignore}
        label="Turn"
      />
    ),
    otherwise: (
      <AngleSlider
        value={90}
        onValueChange={ignore}
        label="Turn"
      />
    ),
    does: hold('angle-slider__thumb'),
  },
  {
    component: 'AngleSlider',
    look: 'a look of its own while held',
    part: 'angle-slider',
    wears: angleSliderStyles.held,
    asked: (
      <AngleSlider
        value={90}
        onValueChange={ignore}
        label="Turn"
      />
    ),
    otherwise: (
      <AngleSlider
        value={90}
        onValueChange={ignore}
        label="Turn"
      />
    ),
    does: hold('angle-slider__thumb'),
  },
  {
    component: 'Switch',
    look: 'a look of its own while held',
    part: 'switch',
    wears: lensStyles.controlHeld,
    asked: (
      <Switch
        checked
        onCheckedChange={ignore}
        label="Indexing"
      />
    ),
    otherwise: (
      <Switch
        checked
        onCheckedChange={ignore}
        label="Indexing"
      />
    ),
    does: hold('switch'),
  },
  {
    component: 'ColorPicker',
    look: 'a mark while open',
    part: 'color-picker__trigger',
    wears: colorPickerStyles.triggerOpen,
    asked: (
      <ColorPicker
        value="#ff0000"
        onValueChange={ignore}
        label="Accent"
        alpha
      />
    ),
    otherwise: (
      <ColorPicker
        value="#ff0000"
        onValueChange={ignore}
        label="Accent"
        alpha
      />
    ),
    does: clickButton,
  },
  {
    component: 'DatePicker',
    look: 'a mark while open',
    part: 'date-picker__trigger',
    wears: datePickerStyles.triggerOpen,
    asked: (
      <DatePicker
        value={null}
        onValueChange={ignore}
        label="Due"
      />
    ),
    otherwise: (
      <DatePicker
        value={null}
        onValueChange={ignore}
        label="Due"
      />
    ),
    does: clickButton,
  },
  {
    component: 'DatePicker',
    look: 'room for a time where it asks for one',
    part: 'date-picker__panel',
    wears: datePickerStyles.panelTall,
    asked: (
      <DatePicker
        value={null}
        onValueChange={ignore}
        label="Due"
        time
      />
    ),
    otherwise: (
      <DatePicker
        value={null}
        onValueChange={ignore}
        label="Due"
      />
    ),
    opens: clickButton,
  },
  {
    component: 'DateInput',
    look: 'a faint look to what is still to fill in',
    part: 'date-input__segment',
    wears: dateInputStyles.placeholder,
    asked: (
      <DateInput
        value={null}
        onValueChange={ignore}
        label="Start"
      />
    ),
    otherwise: (
      <DateInput
        value={day}
        onValueChange={ignore}
        label="Start"
      />
    ),
  },
  {
    component: 'DateInput',
    look: 'a still look to what cannot be changed',
    part: 'date-input__segment',
    wears: dateInputStyles.segmentReadOnly,
    asked: (
      <DateInput
        value={day}
        onValueChange={ignore}
        label="Start"
        readOnly
      />
    ),
    otherwise: (
      <DateInput
        value={day}
        onValueChange={ignore}
        label="Start"
      />
    ),
  },
  {
    component: 'FileUpload',
    look: 'a mark while files are over it',
    part: 'file-upload__zone',
    wears: fileUploadStyles.zoneOver,
    asked: (
      <FileUpload
        value={files}
        onValueChange={ignore}
        label="Files"
      />
    ),
    otherwise: (
      <FileUpload
        value={files}
        onValueChange={ignore}
        label="Files"
      />
    ),
    does: dragOver,
  },
  {
    component: 'FileUpload',
    look: 'a mark to its line while files are over it',
    part: 'file-upload__line',
    wears: fileUploadStyles.lineOver,
    asked: (
      <FileUpload
        value={files}
        onValueChange={ignore}
        label="Files"
      />
    ),
    otherwise: (
      <FileUpload
        value={files}
        onValueChange={ignore}
        label="Files"
      />
    ),
    does: dragOver,
  },
  {
    component: 'FileUpload',
    look: 'room over what it refused after what it took',
    part: 'file-upload__refused',
    wears: fileUploadStyles.listAfter,
    asked: (
      <FileUpload
        value={files}
        onValueChange={ignore}
        label="Files"
        maxFileSize={1}
      />
    ),
    otherwise: (
      <FileUpload
        value={none}
        onValueChange={ignore}
        label="Files"
        maxFileSize={1}
      />
    ),
    opens: offer,
  },
  {
    component: 'NativeSelect',
    look: 'a faint look to what is still to choose',
    part: 'select__control',
    wears: selectStyles.valuePlaceholder,
    asked: (
      <NativeSelect
        options={options}
        value={null}
        onValueChange={ignore}
        label="Plan"
      />
    ),
    otherwise: (
      <NativeSelect
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
  },
  {
    component: 'Select',
    look: 'a mark while open',
    part: 'select__control',
    wears: selectStyles.controlExpanded,
    asked: (
      <Select
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    otherwise: (
      <Select
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    does: clickCombobox,
  },
  {
    component: 'Select',
    look: 'its mark a turn while open',
    part: 'select__mark',
    wears: selectStyles.markOpen,
    asked: (
      <Select
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    otherwise: (
      <Select
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    does: clickCombobox,
  },
  {
    component: 'Select',
    look: 'a faint look to what is still to choose',
    part: 'select__value',
    wears: selectStyles.valuePlaceholder,
    asked: (
      <Select
        options={options}
        value={null}
        onValueChange={ignore}
        label="Plan"
      />
    ),
    otherwise: (
      <Select
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
  },
  {
    component: 'Select',
    look: 'a way in to a new choice',
    part: 'select__value',
    wears: selectStyles.valueArriving,
    asked: (
      <Select
        options={options}
        value="two"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    otherwise: (
      <Select
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    before: (
      <Select
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
  },
  {
    component: 'SignaturePad',
    look: 'a quiet line under a name',
    part: 'signature-pad__guide',
    wears: signaturePadStyles.signed,
    asked: (
      <SignaturePad
        value={strokes}
        onValueChange={ignore}
        label="Sign"
      />
    ),
    otherwise: (
      <SignaturePad
        value={blank}
        onValueChange={ignore}
        label="Sign"
      />
    ),
  },
  {
    component: 'SignaturePad',
    look: 'no way to clear what is empty',
    part: 'signature-pad__clear',
    wears: signaturePadStyles.clearGone,
    asked: (
      <SignaturePad
        value={blank}
        onValueChange={ignore}
        label="Sign"
      />
    ),
    otherwise: (
      <SignaturePad
        value={strokes}
        onValueChange={ignore}
        label="Sign"
      />
    ),
  },
  {
    component: 'TagsInput',
    look: 'room for what clears it',
    part: 'tags-input__tags',
    wears: tagsInputStyles.tagsClearable,
    asked: (
      <TagsInput
        value={opened}
        onValueChange={ignore}
        label="Tags"
      />
    ),
    otherwise: (
      <TagsInput
        value={opened}
        onValueChange={ignore}
        label="Tags"
        readOnly
      />
    ),
  },
  {
    component: 'TagsInput',
    look: 'no such room while disabled',
    part: 'tags-input__tags',
    wears: tagsInputStyles.tagsClearable,
    asked: (
      <TagsInput
        value={opened}
        onValueChange={ignore}
        label="Tags"
      />
    ),
    otherwise: (
      <TagsInput
        value={opened}
        onValueChange={ignore}
        label="Tags"
        disabled
      />
    ),
  },
  {
    component: 'Checkbox',
    look: 'a full box once checked',
    part: 'checkbox__box',
    wears: checkboxStyles.boxActive,
    asked: (
      <Checkbox
        checked
        onCheckedChange={ignore}
        label="Archived"
      />
    ),
    otherwise: (
      <Checkbox
        checked={false}
        onCheckedChange={ignore}
        label="Archived"
      />
    ),
  },
  {
    component: 'Autocomplete',
    look: 'a flat list',
    part: 'listbox',
    wears: surface.flat,
    asked: (
      <Autocomplete
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    within: flat,
  },
  {
    component: 'Select',
    look: 'a flat list',
    part: 'listbox',
    wears: surface.flat,
    asked: (
      <Select
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    within: flat,
  },
  {
    component: 'ColorPicker',
    look: 'a flat panel',
    part: 'color-picker__panel',
    wears: surface.flat,
    asked: (
      <ColorPicker
        value="#ff0000"
        onValueChange={ignore}
        label="Accent"
      />
    ),
    within: flat,
  },
  {
    component: 'DatePicker',
    look: 'a flat panel',
    part: 'date-picker__panel',
    wears: surface.flat,
    asked: (
      <DatePicker
        value={null}
        onValueChange={ignore}
        label="Due"
      />
    ),
    within: flat,
  },
  {
    component: 'TimePicker',
    look: 'a flat panel',
    part: 'time-picker__panel',
    wears: surface.flat,
    asked: (
      <TimePicker
        value={null}
        onValueChange={ignore}
        label="At"
      />
    ),
    within: flat,
    opens: clickButton,
  },
  {
    component: 'NavigationMenu',
    look: 'a flat panel',
    part: 'navigation-menu__viewport',
    wears: surface.flat,
    asked: (<NavigationMenu items={entries} label="Main" />),
    within: flat,
  },
  {
    component: 'HoverCard',
    look: 'a flat look',
    part: 'hover-card',
    wears: surface.flat,
    asked: (<HoverCard trigger="Session">Words</HoverCard>),
    within: flat,
  },
  {
    component: 'Tooltip',
    look: 'a flat look',
    part: 'tooltip',
    wears: surface.flat,
    asked: (<Tooltip trigger="Save" content="Words" />),
    within: flat,
  },
  {
    component: 'Toast',
    look: 'a flat look',
    part: 'toast',
    wears: toastStyles.toastFlat,
    asked: (<ToastProvider><Pusher /></ToastProvider>),
    within: flat,
    opens: clickButton,
  },
  {
    component: 'Slider',
    look: 'no easing behind the hand',
    part: 'slider',
    wears: sliderStyles.following,
    asked: (
      <Slider
        value={4}
        onValueChange={ignore}
        label="Size"
      />
    ),
    does: hold('slider__thumb'),
  },
  {
    component: 'AngleSlider',
    look: 'no easing behind the hand',
    part: 'angle-slider',
    wears: angleSliderStyles.following,
    asked: (
      <AngleSlider
        value={90}
        onValueChange={ignore}
        label="Turn"
      />
    ),
    does: hold('angle-slider__thumb'),
  },
  {
    component: 'AngleSlider',
    look: 'a round copy under the glass',
    part: 'lens__copy',
    wears: lensStyles.copyRound,
    asked: (
      <AngleSlider
        value={90}
        onValueChange={ignore}
        label="Turn"
      />
    ),
    otherwise: (
      <Switch
        checked
        onCheckedChange={ignore}
        label="Indexing"
      />
    ),
  },
  ...[
    { part: 'lens', wears: lensStyles.lensHeld },
    { part: 'lens__cover', wears: lensStyles.coverHeld },
    { part: 'lens__rim', wears: lensStyles.rimHeld },
  ]
    .map((worn) => {
      const look: Look = {
        ...worn,
        component: 'Lens',
        look: 'a clear glass while held',
        asked: (
          <Switch
            checked
            onCheckedChange={ignore}
            label="Indexing"
          />
        ),
        does: hold('switch'),
      };

      return look;
    }),
  {
    component: 'SignaturePad',
    look: 'a quiet line from the first stroke',
    part: 'signature-pad__guide',
    wears: signaturePadStyles.signed,
    asked: (
      <SignaturePad
        value={blank}
        onValueChange={ignore}
        label="Sign"
      />
    ),
    does: hold('signature-pad'),
  },
  {
    component: 'Tabs',
    look: 'its labels for a screen reader alone where it shows icons',
    part: 'tabs__label',
    wears: reset.srOnly,
    asked: (
      <Tabs
        items={views}
        value="one"
        onValueChange={ignore}
        label="Views"
        iconOnly
      >
        Body
      </Tabs>
    ),
    otherwise: (
      <Tabs
        items={views}
        value="one"
        onValueChange={ignore}
        label="Views"
      >
        Body
      </Tabs>
    ),
  },
  {
    component: 'FloatingPanel',
    look: 'the whole window once maximized',
    part: 'floating-panel',
    wears: floatingPanelStyles.maximized,
    asked: (
      <FloatingPanel
        open
        onClose={ignore}
        title="Plan"
      >
        Words
      </FloatingPanel>
    ),
    does: clickNamed('Maximise'),
  },
  {
    component: 'Option',
    look: 'a warning where it destroys',
    part: 'option',
    wears: optionStyles.rowDestructive,
    asked: (
      <Menu
        items={destroying}
        onSelect={ignore}
        trigger="More"
      />
    ),
    otherwise: (
      <Menu
        items={oneAction}
        onSelect={ignore}
        trigger="More"
      />
    ),
    opens: clickButton,
  },
  {
    component: 'Option',
    look: 'a dim look while disabled',
    part: 'option',
    wears: optionStyles.rowDisabled,
    asked: (
      <Menu
        items={barredAction}
        onSelect={ignore}
        trigger="More"
      />
    ),
    otherwise: (
      <Menu
        items={oneAction}
        onSelect={ignore}
        trigger="More"
      />
    ),
    opens: clickButton,
  },
  {
    component: 'Icon',
    look: 'a chevron the other way from the right',
    part: 'icon',
    wears: iconStyles.mirrored,
    asked: (<Icon name="chevronLeft" className="burni-icon" />),
    within: rightToLeft,
  },
  {
    component: 'PaneDivider',
    look: 'a handle across where horizontal',
    part: 'panes__handle',
    wears: paneDividerStyles.handleHorizontal,
    asked: (
      <PaneDivider
        panes={panes}
        label="Width"
        orientation="horizontal"
      />
    ),
    otherwise: (
      <PaneDivider
        panes={panes}
        label="Width"
        orientation="vertical"
      />
    ),
  },
  {
    component: 'PaneDivider',
    look: 'a grip across where horizontal',
    part: 'panes__grip',
    wears: paneDividerStyles.gripHorizontal,
    asked: (
      <PaneDivider
        panes={panes}
        label="Width"
        orientation="horizontal"
      />
    ),
    otherwise: (
      <PaneDivider
        panes={panes}
        label="Width"
        orientation="vertical"
      />
    ),
  },
  {
    component: 'PaneDivider',
    look: 'a handle across where vertical',
    part: 'panes__handle',
    wears: paneDividerStyles.handleVertical,
    asked: (
      <PaneDivider
        panes={panes}
        label="Width"
        orientation="vertical"
      />
    ),
    otherwise: (
      <PaneDivider
        panes={panes}
        label="Width"
        orientation="horizontal"
      />
    ),
  },
  {
    component: 'PaneDivider',
    look: 'a grip across where vertical',
    part: 'panes__grip',
    wears: paneDividerStyles.gripVertical,
    asked: (
      <PaneDivider
        panes={panes}
        label="Width"
        orientation="vertical"
      />
    ),
    otherwise: (
      <PaneDivider
        panes={panes}
        label="Width"
        orientation="horizontal"
      />
    ),
  },
];

const chosen: readonly Chosen[] = [
  {
    component: 'Menu',
    look: 'the row of a submenu a chevron',
    part: 'menu__into',
    wears: menuStyles.into,
    asked: (
      <Menu
        items={branching}
        onSelect={ignore}
        trigger="More"
      />
    ),
    expected: [true],
    opens: clickButton,
  },
  {
    component: 'BottomNavigation',
    look: 'the link of this page a mark',
    part: 'bottom-navigation__link',
    wears: bottomNavigationStyles.linkCurrent,
    asked: (
      <BottomNavigation
        items={pages}
        label="Main"
        current="/one"
      />
    ),
    expected: [true, false],
  },
  {
    component: 'NavigationMenu',
    look: 'the entries that lead here a mark',
    part: 'navigation-menu__entry',
    wears: navigationMenuStyles.entryCurrent,
    asked: (<NavigationMenu items={entries} label="Main" />),
    expected: [
      true,
      false,
      true,
      false,
    ],
  },
  {
    component: 'NavigationMenu',
    look: 'the link of this page a mark',
    part: 'navigation-menu__link',
    wears: navigationMenuStyles.linkCurrent,
    asked: (<NavigationMenu items={entries} label="Main" />),
    expected: [
      true,
      false,
      false,
    ],
  },
  {
    component: 'NavigationMenu',
    look: 'the chevron of an open entry a turn',
    part: 'navigation-menu__chevron',
    wears: navigationMenuStyles.chevronOpen,
    asked: (<NavigationMenu items={entries} label="Main" />),
    expected: [true, false],
    opens: clickButton,
  },
  {
    component: 'Sidebar',
    look: 'the link of this page a mark',
    part: 'sidebar__link',
    wears: sidebarStyles.linkCurrent,
    asked: (<Sidebar groups={sections} label="Main" />),
    expected: [
      true,
      false,
      false,
    ],
  },
  {
    component: 'Sidebar',
    look: 'a letter to a link without an icon',
    part: 'sidebar__icon',
    wears: sidebarStyles.initial,
    asked: (
      <Sidebar
        groups={sections}
        label="Main"
        collapsed
      />
    ),
    expected: [
      false,
      true,
      true,
    ],
  },
  {
    component: 'Sidebar',
    look: 'no letter to show while it is open',
    part: 'sidebar__icon',
    wears: sidebarStyles.faded,
    asked: (<Sidebar groups={sections} label="Main" />),
    expected: [
      false,
      true,
      true,
    ],
  },
  {
    component: 'Sidebar',
    look: 'a letter to show once it is folded',
    part: 'sidebar__icon',
    wears: sidebarStyles.faded,
    asked: (
      <Sidebar
        groups={sections}
        label="Main"
        collapsed
      />
    ),
    expected: [
      false,
      false,
      false,
    ],
  },
  {
    component: 'Sidebar',
    look: 'the rule of a group with a heading',
    part: 'sidebar__group',
    wears: sidebarStyles.rule,
    asked: (<Sidebar groups={sections} label="Main" />),
    expected: [false, true],
  },
  {
    component: 'TableOfContents',
    look: 'the heading in view a mark',
    part: 'table-of-contents__link',
    wears: tableOfContentsStyles.linkCurrent,
    asked: (
      <>
        <h2 id="one">One</h2>
        <TableOfContents items={headings} />
      </>
    ),
    expected: [true, false],
    opens: clickLink,
  },
  {
    component: 'Tabs',
    look: 'the chosen tab a mark',
    part: 'tabs__trigger',
    wears: track.itemSelected,
    asked: (
      <Tabs
        items={views}
        value="one"
        onValueChange={ignore}
        label="Views"
      >
        Body
      </Tabs>
    ),
    expected: [true, false],
  },
  {
    component: 'Tabs',
    look: 'a dim look to a disabled tab',
    part: 'tabs__trigger',
    wears: track.itemDisabled,
    asked: (
      <Tabs
        items={views}
        value="one"
        onValueChange={ignore}
        label="Views"
      >
        Body
      </Tabs>
    ),
    expected: [false, true],
  },
  {
    component: 'Accordion',
    look: 'a dim look to a disabled row',
    part: 'accordion__trigger',
    wears: accordionStyles.triggerDisabled,
    asked: (<Accordion items={folds} defaultValue={opened} />),
    expected: [false, true],
  },
  {
    component: 'Accordion',
    look: 'the mark to the far end where nothing stands between',
    part: 'accordion__mark',
    wears: accordionStyles.markPushed,
    asked: (<Accordion items={folds} defaultValue={opened} />),
    expected: [false, true],
  },
  {
    component: 'Accordion',
    look: 'the mark of an open row a turn',
    part: 'accordion__mark',
    wears: accordionStyles.markOpen,
    asked: (<Accordion items={folds} defaultValue={opened} />),
    expected: [true, false],
  },
  {
    component: 'CodeBlock',
    look: 'a tint to the lines with a mark',
    part: 'code-block__line',
    wears: code.marked,
    asked: (
      <CodeBlock
        code={CODE}
        language="ts"
        addedLines={first}
        removedLines={second}
        highlightLines={third}
      />
    ),
    expected: [
      true,
      true,
      true,
      false,
    ],
  },
  {
    component: 'CodeBlock',
    look: 'a tint to an added line',
    part: 'code-block__line',
    wears: code.added,
    asked: (
      <CodeBlock
        code={CODE}
        language="ts"
        addedLines={first}
        removedLines={second}
        highlightLines={third}
      />
    ),
    expected: [
      true,
      false,
      false,
      false,
    ],
  },
  {
    component: 'CodeBlock',
    look: 'a tint to a removed line',
    part: 'code-block__line',
    wears: code.removed,
    asked: (
      <CodeBlock
        code={CODE}
        language="ts"
        addedLines={first}
        removedLines={second}
        highlightLines={third}
      />
    ),
    expected: [
      false,
      true,
      false,
      false,
    ],
  },
  {
    component: 'CodeBlock',
    look: 'a tint to a highlighted line',
    part: 'code-block__line',
    wears: codeBlockStyles.highlighted,
    asked: (
      <CodeBlock
        code={CODE}
        language="ts"
        addedLines={first}
        removedLines={second}
        highlightLines={third}
      />
    ),
    expected: [
      false,
      false,
      true,
      false,
    ],
  },
  {
    component: 'CodeBlock',
    look: 'a color to the sign of an added line',
    part: 'code-block__diff-sign',
    wears: code.addedSign,
    asked: (
      <CodeBlock
        code={CODE}
        language="ts"
        addedLines={first}
        removedLines={second}
        highlightLines={third}
      />
    ),
    expected: [
      true,
      false,
      false,
      false,
    ],
  },
  {
    component: 'CodeBlock',
    look: 'a color to the sign of a removed line',
    part: 'code-block__diff-sign',
    wears: code.removedSign,
    asked: (
      <CodeBlock
        code={CODE}
        language="ts"
        addedLines={first}
        removedLines={second}
        highlightLines={third}
      />
    ),
    expected: [
      false,
      true,
      false,
      false,
    ],
  },
  {
    component: 'Diff',
    look: 'room over every range after the first',
    part: 'diff__range',
    wears: diffStyles.rangeNext,
    asked: (<Diff hunks={hunks} />),
    expected: [false, true],
  },
  {
    component: 'Diff',
    look: 'a tint to the lines that changed',
    part: 'diff__line',
    wears: code.marked,
    asked: (<Diff hunks={hunks} />),
    expected: [
      true,
      true,
      false,
      false,
    ],
  },
  {
    component: 'Diff',
    look: 'a tint to an added line',
    part: 'diff__line',
    wears: code.added,
    asked: (<Diff hunks={hunks} />),
    expected: [
      false,
      true,
      false,
      false,
    ],
  },
  {
    component: 'Diff',
    look: 'a tint to a removed line',
    part: 'diff__line',
    wears: code.removed,
    asked: (<Diff hunks={hunks} />),
    expected: [
      true,
      false,
      false,
      false,
    ],
  },
  {
    component: 'Diff',
    look: 'a color to the sign of an added line',
    part: 'diff__sign',
    wears: code.addedSign,
    asked: (<Diff hunks={hunks} />),
    expected: [
      false,
      true,
      false,
      false,
    ],
  },
  {
    component: 'Diff',
    look: 'a color to the sign of a removed line',
    part: 'diff__sign',
    wears: code.removedSign,
    asked: (<Diff hunks={hunks} />),
    expected: [
      true,
      false,
      false,
      false,
    ],
  },
  {
    component: 'Marquee',
    look: 'every copy the look of one',
    part: 'marquee__content',
    wears: marqueeStyles.copy,
    asked: (<Marquee items={moving} label="Logos" />),
    expected: [false, true],
  },
  {
    component: 'ProgressLinear',
    look: 'no moving look from the right with an end to see',
    part: 'progress__range',
    wears: progressLinearStyles.rangeBusyRtl,
    asked: (<ProgressLinear value={40} label="Upload" />),
    expected: [false],
    within: rightToLeft,
  },
  {
    component: 'ProgressLinear',
    look: 'no moving look from the right in a column',
    part: 'progress__range',
    wears: progressLinearStyles.rangeBusyRtl,
    asked: (
      <ProgressLinear
        value={null}
        label="Upload"
        orientation="vertical"
      />
    ),
    expected: [false],
    within: rightToLeft,
  },
  {
    component: 'ProgressLinear',
    look: 'no moving look up a column with an end to see',
    part: 'progress__range',
    wears: progressLinearStyles.rangeBusyVertical,
    asked: (
      <ProgressLinear
        value={40}
        label="Upload"
        orientation="vertical"
      />
    ),
    expected: [false],
  },
  {
    component: 'Card',
    look: 'no flat raise where it does nothing',
    part: 'card',
    wears: cardStyles.interactiveFlat,
    asked: (<Card>Words</Card>),
    expected: [false],
    within: flat,
  },
  {
    component: 'PaneDivider',
    look: 'nothing to see in a pane that is shut',
    part: 'panes__pane',
    wears: paneDividerStyles.shut,
    asked: (
      <PaneDivider
        panes={panes}
        label="Width"
        defaultSize={shutFirst}
      />
    ),
    expected: [true, false],
  },
  {
    component: 'ScrollArea',
    look: 'no edges from the right where another brings its own',
    part: 'scroll-area__viewport',
    wears: scrollAreaStyles.edgesRtl,
    asked: (<ScrollArea viewportProps={viewport}>Words</ScrollArea>),
    expected: [false],
    within: rightToLeft,
  },
  {
    component: 'ColorPicker',
    look: 'squares behind what can be seen through',
    part: 'color-picker__slider',
    wears: colorPickerStyles.sliderChecked,
    asked: (
      <ColorPicker
        value="#ff0000"
        onValueChange={ignore}
        label="Accent"
        alpha
      />
    ),
    expected: [false, true],
    opens: clickButton,
  },
  {
    component: 'ColorPicker',
    look: 'its knobs the middle of their lines',
    part: 'color-picker__thumb',
    wears: colorPickerStyles.sliderThumb,
    asked: (
      <ColorPicker
        value="#ff0000"
        onValueChange={ignore}
        label="Accent"
        alpha
      />
    ),
    expected: [
      false,
      true,
      true,
    ],
    opens: clickButton,
  },
  {
    component: 'DateInput',
    look: 'no such look to what stands between',
    part: 'date-input__literal',
    wears: dateInputStyles.segmentReadOnly,
    asked: (
      <DateInput
        value={day}
        onValueChange={ignore}
        label="Start"
        readOnly
      />
    ),
    expected: [false, false],
  },
  {
    component: 'FileUpload',
    look: 'a warning to the name it refused',
    part: 'file-upload__name',
    wears: fileUploadStyles.nameRefused,
    asked: (
      <FileUpload
        value={files}
        onValueChange={ignore}
        label="Files"
        maxFileSize={1}
      />
    ),
    expected: [false, true],
    opens: offer,
  },
  {
    component: 'FileUpload',
    look: 'a warning to the reason it refused',
    part: 'file-upload__note',
    wears: fileUploadStyles.noteRefused,
    asked: (
      <FileUpload
        value={files}
        onValueChange={ignore}
        label="Files"
        maxFileSize={1}
      />
    ),
    expected: [false, true],
    opens: offer,
  },
  {
    component: 'PasswordInput',
    look: 'an open eye while hidden',
    part: 'password-input__eye',
    wears: passwordInputStyles.eyeAway,
    asked: (
      <PasswordInput
        value="x"
        onValueChange={ignore}
        label="Password"
      />
    ),
    expected: [false, true],
  },
  {
    component: 'PasswordInput',
    look: 'a shut eye while shown',
    part: 'password-input__eye',
    wears: passwordInputStyles.eyeAway,
    asked: (
      <PasswordInput
        value="x"
        onValueChange={ignore}
        label="Password"
      />
    ),
    expected: [true, false],
    opens: clickButton,
  },
  {
    component: 'Select',
    look: 'a faint way out to the words before a choice',
    part: 'select__left',
    wears: selectStyles.valuePlaceholder,
    asked: (
      <Select
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    expected: [true],
    before: (
      <Select
        options={options}
        value={null}
        onValueChange={ignore}
        label="Plan"
      />
    ),
  },
  {
    component: 'Select',
    look: 'a plain way out to the choice before',
    part: 'select__left',
    wears: selectStyles.valuePlaceholder,
    asked: (
      <Select
        options={options}
        value="two"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    expected: [false],
    before: (
      <Select
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
  },
  {
    component: 'CheckboxGroup',
    look: 'a step in where it stands under another',
    part: 'checkbox-group__children',
    wears: checkboxStyles.groupChildren,
    asked: (
      <CheckboxGroup label="Files" nested>
        <Checkbox
          checked
          onCheckedChange={ignore}
          label="Archived"
        />
      </CheckboxGroup>
    ),
    expected: [true],
  },
  {
    component: 'Clipboard',
    look: 'the copy mark until it has copied',
    part: 'clipboard__copy',
    wears: clipboardStyles.away,
    asked: (<Clipboard value="words" />),
    expected: [false],
  },
  {
    component: 'Clipboard',
    look: 'no copy mark once it has copied',
    part: 'clipboard__copy',
    wears: clipboardStyles.away,
    asked: (<Clipboard value="words" />),
    opens: clickButton,
    expected: [true],
  },
  {
    component: 'Clipboard',
    look: 'no tick until it has copied',
    part: 'clipboard__copied',
    wears: clipboardStyles.away,
    asked: (<Clipboard value="words" />),
    expected: [true],
  },
  {
    component: 'Clipboard',
    look: 'a tick once it has copied',
    part: 'clipboard__copied',
    wears: clipboardStyles.away,
    asked: (<Clipboard value="words" />),
    opens: clickButton,
    expected: [false],
  },
  {
    component: 'ColorPicker',
    look: 'the knob on the area a look of its own while held',
    part: 'color-picker__thumb',
    wears: lensStyles.controlHeld,
    asked: (
      <ColorPicker
        value="#ff0000"
        onValueChange={ignore}
        label="Accent"
        alpha
      />
    ),
    opens: clickButton,
    does: hold('color-picker__thumb'),
    expected: [
      true,
      false,
      false,
    ],
  },
  {
    component: 'ColorPicker',
    look: 'the knob of the hue a look of its own while held',
    part: 'color-picker__thumb',
    wears: lensStyles.controlHeld,
    asked: (
      <ColorPicker
        value="#ff0000"
        onValueChange={ignore}
        label="Accent"
        alpha
      />
    ),
    opens: clickButton,
    does: hold('color-picker__thumb', 1),
    expected: [
      false,
      true,
      false,
    ],
  },
  {
    component: 'ColorPicker',
    look: 'the knob of the alpha a look of its own while held',
    part: 'color-picker__thumb',
    wears: lensStyles.controlHeld,
    asked: (
      <ColorPicker
        value="#ff0000"
        onValueChange={ignore}
        label="Accent"
        alpha
      />
    ),
    opens: clickButton,
    does: hold('color-picker__thumb', 2),
    expected: [
      false,
      false,
      true,
    ],
  },
  {
    component: 'Pagination',
    look: 'the button of its page a look of its own',
    part: 'button',
    wears: paginationStyles.pageCurrent,
    asked: (
      <Pagination
        page={2}
        count={30}
        pageSize={10}
        onPageChange={ignore}
        label="Rows"
      />
    ),
    expected: [
      false,
      false,
      true,
      false,
      false,
    ],
  },
  {
    component: 'Pagination',
    look: 'no turn to the numbers it opens with',
    part: 'pagination__number',
    wears: turn.fromEnd,
    asked: (
      <Pagination
        page={5}
        count={400}
        pageSize={10}
        onPageChange={ignore}
        label="Rows"
      />
    ),
    expected: [
      false,
      false,
      false,
      false,
      false,
    ],
  },
  {
    component: 'Pagination',
    look: 'the numbers that grew a turn from the end',
    part: 'pagination__number',
    wears: turn.fromEnd,
    earlier: (
      <Pagination
        page={5}
        count={400}
        pageSize={10}
        onPageChange={ignore}
        label="Rows"
      />
    ),
    asked: (
      <Pagination
        page={20}
        count={400}
        pageSize={10}
        onPageChange={ignore}
        label="Rows"
      />
    ),
    expected: [
      false,
      true,
      true,
      true,
      false,
    ],
  },
  {
    component: 'Pagination',
    look: 'the numbers that fell a turn from the start',
    part: 'pagination__number',
    wears: turn.fromStart,
    earlier: (
      <Pagination
        page={20}
        count={400}
        pageSize={10}
        onPageChange={ignore}
        label="Rows"
      />
    ),
    asked: (
      <Pagination
        page={5}
        count={400}
        pageSize={10}
        onPageChange={ignore}
        label="Rows"
      />
    ),
    expected: [
      false,
      true,
      true,
      true,
      false,
    ],
  },
  {
    component: 'Pagination',
    look: 'a gap that took the place of page two a turn from the end',
    part: 'pagination__gap',
    wears: turn.fromEnd,
    earlier: (
      <Pagination
        page={1}
        count={400}
        pageSize={10}
        onPageChange={ignore}
        label="Rows"
      />
    ),
    asked: (
      <Pagination
        page={20}
        count={400}
        pageSize={10}
        onPageChange={ignore}
        label="Rows"
      />
    ),
    expected: [
      true,
      false,
    ],
  },
  {
    component: 'Pagination',
    look: 'a gap that took the place of page 39 a turn from the start',
    part: 'pagination__gap',
    wears: turn.fromStart,
    earlier: (
      <Pagination
        page={40}
        count={400}
        pageSize={10}
        onPageChange={ignore}
        label="Rows"
      />
    ),
    asked: (
      <Pagination
        page={20}
        count={400}
        pageSize={10}
        onPageChange={ignore}
        label="Rows"
      />
    ),
    expected: [
      false,
      true,
    ],
  },
  {
    component: 'Pagination',
    look: 'the gap before the last pages a turn when there are more of them',
    part: 'pagination__gap',
    wears: turn.fromEnd,
    earlier: (
      <Pagination
        page={20}
        count={400}
        pageSize={10}
        onPageChange={ignore}
        label="Rows"
      />
    ),
    asked: (
      <Pagination
        page={20}
        count={410}
        pageSize={10}
        onPageChange={ignore}
        label="Rows"
      />
    ),
    expected: [
      false,
      true,
    ],
  },
  {
    component: 'Calendar',
    look: 'its title, and not its steps, the look of a name to press',
    part: 'button',
    wears: [calendarStyles.title, calendarStyles.titlePressable],
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
      />
    ),
    expected: [
      true,
      false,
      false,
    ],
  },
  {
    component: 'Calendar',
    look: 'its steps a look of their own',
    part: 'button',
    wears: calendarStyles.step,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
      />
    ),
    expected: [
      false,
      true,
      true,
    ],
  },
  {
    component: 'Calendar',
    look: 'the step past its first month a spent look',
    part: 'button',
    wears: calendarStyles.stepSpent,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
        min={firstOfMay}
      />
    ),
    expected: [
      false,
      true,
      false,
    ],
  },
  {
    component: 'Calendar',
    look: 'no step a spent look where it is off as a whole',
    part: 'button',
    wears: calendarStyles.stepSpent,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
        min={firstOfMay}
        disabled
      />
    ),
    expected: [
      false,
      false,
      false,
    ],
  },
  {
    component: 'Calendar',
    look: 'the marks of its steps a look of their own',
    part: 'button svg',
    wears: calendarStyles.stepMark,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
      />
    ),
    expected: [
      false,
      true,
      true,
    ],
  },
  {
    component: 'Calendar',
    look: 'the mark of a spent step a spent look',
    part: 'button svg',
    wears: calendarStyles.stepMarkSpent,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
        min={firstOfMay}
      />
    ),
    expected: [
      false,
      true,
      false,
    ],
  },
  {
    component: 'Calendar',
    look: 'its title a chevron',
    part: 'button svg',
    wears: calendarStyles.chevron,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
      />
    ),
    expected: [
      true,
      false,
      false,
    ],
  },
  {
    component: 'Calendar',
    look: 'the chevron over its days no turn',
    part: 'button svg',
    wears: calendarStyles.chevronTurned,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
      />
    ),
    expected: [
      false,
      false,
      false,
    ],
  },
  {
    component: 'Calendar',
    look: 'the chevron over its months a turn',
    part: 'button svg',
    wears: calendarStyles.chevronTurned,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
      />
    ),
    opens: clickTitle,
    expected: [
      true,
      false,
      false,
    ],
  },
];

const calendarDays: readonly Days[] = [
  {
    component: 'Calendar',
    look: 'the days of a range a band',
    part: 'calendar__band',
    wears: calendarStyles.bandIn,
    asked: (
      <Calendar
        value={span}
        onValueChange={ignore}
        label="Day"
        selectionMode="range"
      />
    ),
    expected: [
      '6',
      '7',
      '8',
      '9',
    ],
  },
  {
    component: 'Calendar',
    look: 'a round start to a range and a week',
    part: 'calendar__band',
    wears: calendarStyles.bandStart,
    asked: (
      <Calendar
        value={span}
        onValueChange={ignore}
        label="Day"
        selectionMode="range"
      />
    ),
    expected: [
      '26',
      '3',
      '6',
      '10',
      '17',
      '24',
      '31',
    ],
  },
  {
    component: 'Calendar',
    look: 'a round end to a range and a week',
    part: 'calendar__band',
    wears: calendarStyles.bandEnd,
    asked: (
      <Calendar
        value={span}
        onValueChange={ignore}
        label="Day"
        selectionMode="range"
      />
    ),
    expected: [
      '2',
      '9',
      '16',
      '23',
      '30',
      '6',
    ],
  },
  {
    component: 'Calendar',
    look: 'today a mark',
    part: 'calendar__cell',
    wears: calendarStyles.cellToday,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
      />
    ),
    expected: ['13'],
  },
  {
    component: 'Calendar',
    look: 'the chosen days a mark',
    part: 'calendar__cell',
    wears: calendarStyles.cellSelected,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
      />
    ),
    expected: ['6'],
  },
  {
    component: 'Calendar',
    look: 'the days out of reach a faint look',
    part: 'calendar__cell',
    wears: calendarStyles.cellBarred,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
        isDateUnavailable={closedDay}
      />
    ),
    expected: [
      '26',
      '27',
      '28',
      '29',
      '30',
      '7',
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
    ],
  },
  {
    component: 'Calendar',
    look: 'the days that are taken a line through',
    part: 'calendar__cell',
    wears: calendarStyles.cellUnavailable,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
        isDateUnavailable={closedDay}
      />
    ),
    expected: ['7'],
  },
  {
    component: 'Calendar',
    look: 'the other days in reach a look to choose by',
    part: 'calendar__cell',
    wears: calendarStyles.cellFree,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
        min={day}
        max={span[1]}
        isDateUnavailable={closedDay}
      />
    ),
    expected: ['8', '9'],
  },
  {
    component: 'Calendar',
    look: 'no day to choose where it is only read',
    part: 'calendar__cell',
    wears: calendarStyles.cellFree,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
        readOnly
      />
    ),
    expected: [],
  },
  {
    component: 'Calendar',
    look: 'the month picked a mark',
    part: 'calendar__cell',
    wears: calendarStyles.cellSelected,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
      />
    ),
    opens: clickTitle,
    expected: ['May'],
  },
  {
    component: 'Calendar',
    look: 'the months before the first a dim look',
    part: 'calendar__cell',
    wears: calendarStyles.cellBarred,
    asked: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
        min={new CalendarDate(2026, 3, 1)}
      />
    ),
    opens: clickTitle,
    expected: ['Jan', 'Feb'],
  },
  {
    component: 'Calendar',
    look: 'the months to choose from a look of their own',
    part: 'calendar__cell',
    wears: calendarStyles.cellFree,
    asked: (
      <Calendar
        value={lateDays}
        onValueChange={ignore}
        label="Day"
        min={new CalendarDate(2026, 11, 1)}
      />
    ),
    opens: clickTitle,
    expected: ['Nov'],
  },
];

const wears = (element: Element, style: StyleArg): boolean => {
  return part('', style).className
    .trim()
    .split(' ')
    .every((name) => {
      return element.classList.contains(name);
    });
};

const wornBy = ({ part: name, wears: style }: Drawing): boolean[] => {
  const found = [...document.querySelectorAll(`.burni-${name}`)];

  return found
    .map((element) => {
      return wears(element, style);
    });
};

const draw = async ({
  asked,
  earlier,
  before,
  within,
  opens,
  does,
}: Drawing): Promise<void> => {
  const [first, ...rest] = [
    earlier,
    before,
    asked,
  ]
    .filter((element) => {
      return element !== undefined;
    });
  const { rerender } = render(<Material {...within}>{first}</Material>);

  for (const next of rest) {
    await act(nextFrame);
    rerender(<Material {...within}>{next}</Material>);
  }

  await opens?.();
  await does?.();
};

afterEach(() => {
  vi.useRealTimers();
});

describe('The looks of a component', () => {
  it.each(looks)('gives $component $look ($part) when asked, and only then', async (row) => {
    const { asked: drawn, otherwise = drawn } = row;

    await draw(row);

    const asked = new Set(wornBy(row));

    expect(asked).toEqual(new Set([true]));

    cleanup();

    await draw({
      ...row,
      asked: otherwise,
      earlier: undefined,
      before: undefined,
      within: {},
      does: undefined,
    });

    const unasked = new Set(wornBy(row));

    expect(unasked).toEqual(new Set([false]));
  });

  it.each(calendarDays)('gives $component $look', async (row) => {
    vi.setSystemTime(new Date(2026, 4, 13, 12));
    await draw(row);

    const worn = [...document.querySelectorAll(`.burni-${row.part}`)]
      .filter((element) => {
        return wears(element, row.wears);
      })
      .map((element) => {
        return element.textContent;
      });

    expect(worn).toEqual(row.expected);
  });

  it.each(chosen)('gives $component $look', async (row) => {
    await draw(row);

    const worn = wornBy(row);

    expect(worn).toEqual(row.expected);
  });
});
