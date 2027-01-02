import { Accordion } from '@components/data-display/accordion/Accordion.tsx';
import { Avatar } from '@components/data-display/avatar/Avatar.tsx';
import { Badge } from '@components/data-display/badge/Badge.tsx';
import { BarRow } from '@components/data-display/bar-row/BarRow.tsx';
import { CodeBlock } from '@components/data-display/code-block/CodeBlock.tsx';
import { CodeLine } from '@components/data-display/code-line/CodeLine.tsx';
import { Diff } from '@components/data-display/diff/Diff.tsx';
import { Disclosure } from '@components/data-display/disclosure/Disclosure.tsx';
import { EmptyState } from '@components/data-display/empty-state/EmptyState.tsx';
import { Marquee } from '@components/data-display/marquee/Marquee.tsx';
import { MetricCard } from '@components/data-display/metric-card/MetricCard.tsx';
import { OutputBlock } from '@components/data-display/output-block/OutputBlock.tsx';
import { proseElements } from '@components/data-display/prose/partials/proseElements.tsx';
import { Prose } from '@components/data-display/prose/Prose.tsx';
import { QRCode } from '@components/data-display/qr-code/QRCode.tsx';
import { Status } from '@components/data-display/status/Status.tsx';
import { Timer } from '@components/data-display/timer/Timer.tsx';
import { Alert } from '@components/feedback/alert/Alert.tsx';
import { Loader } from '@components/feedback/loader/Loader.tsx';
import { ProgressCircular } from '@components/feedback/progress-circular/ProgressCircular.tsx';
import { ProgressLinear } from '@components/feedback/progress-linear/ProgressLinear.tsx';
import { Skeleton } from '@components/feedback/skeleton/Skeleton.tsx';
import { Spinner } from '@components/feedback/spinner/Spinner.tsx';
import { ToastProvider, useToast } from '@components/feedback/toast/ToastProvider.tsx';
import { Button } from '@components/general/button/Button.tsx';
import { ButtonGroup } from '@components/general/button-group/ButtonGroup.tsx';
import { Clipboard } from '@components/general/clipboard/Clipboard.tsx';
import { IconButton } from '@components/general/icon-button/IconButton.tsx';
import { LinkOverlay } from '@components/general/link-overlay/LinkOverlay.tsx';
import { Toggle } from '@components/general/toggle/Toggle.tsx';
import { AngleSlider } from '@components/inputs/angle-slider/AngleSlider.tsx';
import { Autocomplete } from '@components/inputs/autocomplete/Autocomplete.tsx';
import { Calendar } from '@components/inputs/calendar/Calendar.tsx';
import { Checkbox } from '@components/inputs/checkbox/Checkbox.tsx';
import { CheckboxGroup } from '@components/inputs/checkbox-group/CheckboxGroup.tsx';
import { ColorPicker } from '@components/inputs/color-picker/ColorPicker.tsx';
import { DateInput } from '@components/inputs/date-input/DateInput.tsx';
import { DatePicker } from '@components/inputs/date-picker/DatePicker.tsx';
import { Editable } from '@components/inputs/editable/Editable.tsx';
import { Field } from '@components/inputs/field/Field.tsx';
import { Fieldset } from '@components/inputs/fieldset/Fieldset.tsx';
import { FileUpload } from '@components/inputs/file-upload/FileUpload.tsx';
import { ImageCropper } from '@components/inputs/image-cropper/ImageCropper.tsx';
import { Input } from '@components/inputs/input/Input.tsx';
import { InputGroup } from '@components/inputs/input-group/InputGroup.tsx';
import { Listbox } from '@components/inputs/listbox/Listbox.tsx';
import { NativeSelect } from '@components/inputs/native-select/NativeSelect.tsx';
import { NumberInput } from '@components/inputs/number-input/NumberInput.tsx';
import { PasswordInput } from '@components/inputs/password-input/PasswordInput.tsx';
import { PinInput } from '@components/inputs/pin-input/PinInput.tsx';
import { RadioGroup } from '@components/inputs/radio-group/RadioGroup.tsx';
import { RatingGroup } from '@components/inputs/rating-group/RatingGroup.tsx';
import { SegmentedControl } from '@components/inputs/segmented-control/SegmentedControl.tsx';
import { Select } from '@components/inputs/select/Select.tsx';
import { SignaturePad } from '@components/inputs/signature-pad/SignaturePad.tsx';
import { Slider } from '@components/inputs/slider/Slider.tsx';
import { Switch } from '@components/inputs/switch/Switch.tsx';
import { TagsInput } from '@components/inputs/tags-input/TagsInput.tsx';
import { Textarea } from '@components/inputs/textarea/Textarea.tsx';
import { TimePicker } from '@components/inputs/time-picker/TimePicker.tsx';
import { ToggleGroup } from '@components/inputs/toggle-group/ToggleGroup.tsx';
import { AspectRatio } from '@components/layout/aspect-ratio/AspectRatio.tsx';
import { Card } from '@components/layout/card/Card.tsx';
import { DividerLabel } from '@components/layout/divider-label/DividerLabel.tsx';
import { Eyebrow } from '@components/layout/eyebrow/Eyebrow.tsx';
import { Material } from '@components/layout/material/Material.tsx';
import { PaneDivider } from '@components/layout/pane-divider/PaneDivider.tsx';
import { Panel } from '@components/layout/panel/Panel.tsx';
import { ResizeHandle } from '@components/layout/resize-handle/ResizeHandle.tsx';
import { ScrollArea } from '@components/layout/scroll-area/ScrollArea.tsx';
import { SectionHeader } from '@components/layout/section-header/SectionHeader.tsx';
import { Stack } from '@components/layout/stack/Stack.tsx';
import { BottomNavigation } from '@components/navigation/bottom-navigation/BottomNavigation.tsx';
import { Breadcrumb } from '@components/navigation/breadcrumb/Breadcrumb.tsx';
import { Menu } from '@components/navigation/menu/Menu.tsx';
import { NavigationMenu } from '@components/navigation/navigation-menu/NavigationMenu.tsx';
import { Pagination } from '@components/navigation/pagination/Pagination.tsx';
import { Sidebar } from '@components/navigation/sidebar/Sidebar.tsx';
import { SkipNav } from '@components/navigation/skip-nav/SkipNav.tsx';
import { TableOfContents } from '@components/navigation/table-of-contents/TableOfContents.tsx';
import { TabsPanel } from '@components/navigation/tabs/partials/TabsPanel.tsx';
import { Tabs } from '@components/navigation/tabs/Tabs.tsx';
import { Dialog } from '@components/overlays/dialog/Dialog.tsx';
import { Drawer } from '@components/overlays/drawer/Drawer.tsx';
import { FloatingPanel } from '@components/overlays/floating-panel/FloatingPanel.tsx';
import { Popover } from '@components/overlays/popover/Popover.tsx';
import { CalendarDate } from '@internationalized/date';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { range } from 'es-toolkit';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import type { FC, ReactElement } from 'react';

interface Sample {
  readonly component: string;
  readonly element: ReactElement;
  readonly opens?: 'button' | 'combobox';
  readonly names: readonly string[];
}

interface State {
  readonly component: string;
  readonly state: string;
  readonly element: ReactElement;
  readonly opens?: 'button' | 'combobox';
  // A list only draws some of its rows once its height is known.
  readonly tall?: boolean;
  readonly does?: () => Promise<void>;
  readonly names: readonly string[];
}

const ignore = vi.fn();

const one = ['one'];

const options = [
  { value: 'one', label: 'One' },
  { value: 'two', label: 'Two' },
];

const grouped = [{
  value: 'one',
  label: 'One',
  detail: 'First',
  group: 'All',
}];

const swatches = [{ value: '#00ff00', label: 'Green' }];

const picture = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

const day = new CalendarDate(2026, 5, 4);

const days = [day];

const sizes = [10, 20];

const added = [1];

const files = [new File(['x'], 'notes.txt')];

const control = (): string => {
  return 'Box';
};

const links = [{
  value: 'one',
  label: 'One',
  href: '/one',
  icon: '1',
}];

const crumbs = [{ label: 'Home', href: '/' }, { label: 'Here' }];

const menu = [
  {
    value: 'one',
    label: 'One',
    group: 'First',
  },
  {
    value: 'two',
    label: 'Two',
    group: 'Second',
  },
];

const groups = [
  {
    value: 'docs',
    label: 'Docs',
    links: [{
      value: 'api',
      label: 'API',
      href: '/api',
      detail: 'All',
    }],
  },
  {
    value: 'blog',
    label: 'Blog',
    href: '/blog',
  },
];

const sections = [{
  value: 'all',
  heading: 'All',
  links,
}];

const shortcuts = [{
  value: 'copy',
  label: 'Copy',
  hint: 'C',
}];

const headings = [{
  value: 'one',
  label: 'One',
  depth: 2,
}];

const rows = [{
  value: 'one',
  summary: 'One',
  content: 'Body',
  meta: '3',
}];

const bars = [{
  key: 'one',
  label: 'One',
  value: 3,
  qualifier: 'x',
  trailing: 'y',
}];

const hunks = [{
  file: 'a.ts',
  oldStart: 1,
  newStart: 1,
  lines: [
    '-a',
    '+b',
    ' c',
  ],
}];

const moving = [{ id: 'one', content: 'One' }];

const panes = [{ id: 'one', content: 'One' }, { id: 'two', content: 'Two' }];

const SAMPLES: readonly Sample[] = [
  {
    component: 'AngleSlider',
    element: (
      <AngleSlider
        value={90}
        onValueChange={ignore}
        label="Turn"
      />
    ),
    names: [
      'angle-slider',
      'angle-slider__copy',
      'angle-slider__face',
      'angle-slider__rail',
      'angle-slider__row',
      'angle-slider__thumb',
      'angle-slider-field',
      'field__fold',
      'field__label',
      'field__notes',
      'field__slot',
      'lens',
      'lens__clip',
      'lens__copy',
      'lens__cover',
      'lens__defs',
      'lens__rim',
      'lens__scene',
    ],
  },
  {
    component: 'Autocomplete',
    element: (
      <Autocomplete
        options={options}
        value={null}
        onValueChange={ignore}
        label="City"
      />
    ),
    names: [
      'autocomplete',
      'autocomplete__toggle',
      'field__fold',
      'field__label',
      'field__notes',
      'field__slot',
      'icon__shape',
      'input',
      'input__control',
      'layer',
      'listbox',
      'listbox__scroller',
      'option',
      'option__label',
      'option__state',
      'option__text',
      'scroll-area',
      'scroll-area__bar',
      'scroll-area__content',
      'scroll-area__corner',
      'scroll-area__thumb',
      'scroll-area__viewport',
    ],
  },
  {
    component: 'Calendar',
    element: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
      />
    ),
    names: [
      'button',
      'button__label',
      'calendar',
      'calendar__band',
      'calendar__cell',
      'calendar__header',
      'calendar__month',
      'calendar__name',
      'calendar__names',
      'calendar__slot',
      'calendar__table',
      'calendar__title',
      'calendar__weekday',
      'icon__shape',
    ],
  },
  {
    component: 'Checkbox',
    element: (
      <Checkbox
        checked
        onCheckedChange={ignore}
        label="Archived"
        detail="Old ones"
      />
    ),
    names: [
      'checkbox',
      'checkbox__box',
      'checkbox__input',
      'checkbox__label',
      'checkbox__mark',
      'checkbox__name',
      'field__fold',
      'field__hint',
      'field__notes',
      'field__slot',
      'icon__shape',
    ],
  },
  {
    component: 'CheckboxGroup',
    element: (
      <CheckboxGroup label="Files">
        <Checkbox
          checked
          onCheckedChange={ignore}
          label="Archived"
        />
      </CheckboxGroup>
    ),
    names: [
      'checkbox',
      'checkbox__box',
      'checkbox__input',
      'checkbox__label',
      'checkbox__mark',
      'checkbox__name',
      'checkbox-group',
      'field__fold',
      'field__notes',
      'field__slot',
      'icon__shape',
    ],
  },
  {
    component: 'ColorPicker',
    element: (
      <ColorPicker
        value="#ff0000"
        onValueChange={ignore}
        label="Accent"
        alpha
        swatches={swatches}
      />
    ),
    opens: 'button',
    names: [
      'color-picker',
      'color-picker__area',
      'color-picker__chip',
      'color-picker__field',
      'color-picker__input',
      'color-picker__mark',
      'color-picker__panel',
      'color-picker__posted',
      'color-picker__shade',
      'color-picker__slider',
      'color-picker__swatch',
      'color-picker__swatches',
      'color-picker__thumb',
      'color-picker__track',
      'color-picker__trigger',
      'color-picker__value',
      'field__fold',
      'field__label',
      'field__notes',
      'field__slot',
      'icon__shape',
      'layer',
      'lens',
      'lens__clip',
      'lens__copy',
      'lens__cover',
      'lens__defs',
      'lens__rim',
      'lens__scene',
    ],
  },
  {
    component: 'DateInput',
    element: (
      <DateInput
        value={null}
        onValueChange={ignore}
        label="Start"
      />
    ),
    names: [
      'date-input',
      'date-input__input',
      'date-input__literal',
      'date-input__segment',
      'date-input-field',
      'field__fold',
      'field__label',
      'field__notes',
      'field__shell',
      'field__slot',
    ],
  },
  {
    component: 'DatePicker',
    element: (
      <DatePicker
        value={null}
        onValueChange={ignore}
        label="Due"
        time
      />
    ),
    opens: 'button',
    names: [
      'button',
      'button__label',
      'calendar__band',
      'calendar__cell',
      'calendar__header',
      'calendar__month',
      'calendar__name',
      'calendar__names',
      'calendar__slot',
      'calendar__table',
      'calendar__title',
      'calendar__weekday',
      'date-input',
      'date-input__input',
      'date-input__literal',
      'date-input__segment',
      'date-input-field',
      'date-picker',
      'date-picker__day',
      'date-picker__day-time',
      'date-picker__panel',
      'date-picker__trigger',
      'field__fold',
      'field__label',
      'field__notes',
      'field__shell',
      'field__slot',
      'icon__shape',
      'layer',
      'segmented',
      'segmented__label',
      'segmented__option',
      'segmented__thumb',
      'time-dial',
      'time-dial__dot',
      'time-dial__face',
      'time-dial__figure',
      'time-dial__hand',
      'time-dial__head',
      'time-dial__lit',
      'time-dial__number',
      'time-dial__numbers',
      'time-dial__plain',
      'time-dial__separator',
      'time-dial__slider',
      'time-dial__time',
    ],
  },
  {
    component: 'Editable',
    element: (
      <Editable
        value="Draft"
        onValueChange={ignore}
        label="Title"
        edit
      />
    ),
    names: [
      'editable',
      'editable__actions',
      'editable__area',
      'editable__cancel',
      'editable__control',
      'editable__preview',
      'editable__submit',
      'field',
      'field__fold',
      'field__label',
      'field__notes',
      'field__slot',
      'icon__shape',
    ],
  },
  {
    component: 'Field',
    element: (
      <Field
        label="Name"
        required
        hint="In full"
        error="Missing"
      >
        {control}
      </Field>
    ),
    names: [
      'field',
      'field__error',
      'field__fold',
      'field__hint',
      'field__label',
      'field__notes',
      'field__required',
      'field__slot',
    ],
  },
  {
    component: 'Fieldset',
    element: <Fieldset label="Address">Street</Fieldset>,
    names: [
      'field__fold',
      'field__notes',
      'field__slot',
      'fieldset',
      'fieldset__body',
      'fieldset__legend',
    ],
  },
  {
    component: 'FileUpload',
    element: (
      <FileUpload
        value={files}
        onValueChange={ignore}
        label="Files"
      />
    ),
    names: [
      'button',
      'button__label',
      'field__fold',
      'field__label',
      'field__notes',
      'field__slot',
      'file-upload',
      'file-upload__edge',
      'file-upload__file',
      'file-upload__files',
      'file-upload__input',
      'file-upload__line',
      'file-upload__name',
      'file-upload__note',
      'file-upload__zone',
      'file-upload-field',
      'icon__shape',
      'icon-button',
      'layer',
      'popup__arrow',
      'popup__arrow-tip',
      'tooltip',
    ],
  },
  {
    component: 'ImageCropper',
    element: <ImageCropper src={picture} label="Portrait" />,
    names: [
      'field__fold',
      'field__notes',
      'field__slot',
      'image-cropper',
      'image-cropper__corner',
      'image-cropper__crop',
      'image-cropper__edge',
      'image-cropper__grid',
      'image-cropper__image',
      'image-cropper__viewport',
      'image-cropper__zoom',
      'lens',
      'lens__clip',
      'lens__copy',
      'lens__cover',
      'lens__defs',
      'lens__rim',
      'lens__scene',
      'slider',
      'slider__copy',
      'slider__copy-fill',
      'slider__fill',
      'slider__label',
      'slider__rail',
      'slider__thumb',
      'slider__value',
      'slider-field',
      'slider-row',
    ],
  },
  {
    component: 'Input',
    element: (
      <Input
        value="Ada"
        onValueChange={ignore}
        onClear={ignore}
        label="Name"
        mark="@"
        trailing="km"
      />
    ),
    names: [
      'field',
      'field__fold',
      'field__label',
      'field__notes',
      'field__shell',
      'field__slot',
      'icon__shape',
      'input__clear',
      'input__clear-disc',
      'input__control',
      'input__mark',
      'input__trailing',
    ],
  },
  {
    component: 'InputGroup',
    element: (
      <InputGroup
        label="Price"
        before="$"
        after="USD"
      >
        5
      </InputGroup>
    ),
    names: [
      'input-group',
      'input-group__after',
      'input-group__before',
      'input-group__notes',
    ],
  },
  {
    component: 'Listbox',
    element: (
      <Listbox
        options={grouped}
        value={one}
        onValueChange={ignore}
        label="Views"
      />
    ),
    names: [
      'icon__shape',
      'listbox',
      'listbox__content',
      'listbox__group',
      'listbox__label',
      'listbox__rows',
      'listbox__well',
      'optgroup__label',
      'option',
      'option__detail',
      'option__label',
      'option__state',
      'option__text',
      'scroll-area',
      'scroll-area__bar',
      'scroll-area__content',
      'scroll-area__corner',
      'scroll-area__thumb',
      'scroll-area__viewport',
    ],
  },
  {
    component: 'NativeSelect',
    element: (
      <NativeSelect
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    names: [
      'field__fold',
      'field__notes',
      'field__slot',
      'icon__shape',
      'select',
      'select__control',
      'select__label',
      'select__mark',
      'select__option',
    ],
  },
  {
    component: 'NumberInput',
    element: (
      <NumberInput
        value="3"
        onValueChange={ignore}
        label="Seats"
      />
    ),
    names: [
      'field',
      'field__fold',
      'field__label',
      'field__notes',
      'field__shell',
      'field__slot',
      'icon__shape',
      'number-input__chevron',
      'number-input__control',
      'number-input__step',
      'number-input__steppers',
    ],
  },
  {
    component: 'PasswordInput',
    element: (
      <PasswordInput
        value="x"
        onValueChange={ignore}
        label="Password"
      />
    ),
    names: [
      'field',
      'field__fold',
      'field__label',
      'field__notes',
      'field__shell',
      'field__slot',
      'icon__shape',
      'password-input__control',
      'password-input__eye',
      'password-input__reveal',
    ],
  },
  {
    component: 'PinInput',
    element: (
      <PinInput
        value={one}
        count={2}
        onValueChange={ignore}
        label="Code"
      />
    ),
    names: [
      'field',
      'field__fold',
      'field__label',
      'field__notes',
      'field__slot',
      'pin-input',
      'pin-input__cell',
      'pin-input__input',
    ],
  },
  {
    component: 'RadioGroup',
    element: (
      <RadioGroup
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    names: [
      'field__fold',
      'field__label',
      'field__notes',
      'field__slot',
      'radio-group',
      'radio-group__dot',
      'radio-group__name',
      'radio-group__option',
      'radio-group-field',
    ],
  },
  {
    component: 'RatingGroup',
    element: (
      <RatingGroup
        value={2}
        onValueChange={ignore}
        label="Rating"
      />
    ),
    names: [
      'field__fold',
      'field__label',
      'field__notes',
      'field__slot',
      'icon__shape',
      'rating-group',
      'rating-group__fill',
      'rating-group__input',
      'rating-group__item',
      'rating-group__star',
      'rating-group-field',
    ],
  },
  {
    component: 'SegmentedControl',
    element: (
      <SegmentedControl
        options={options}
        value="one"
        onValueChange={ignore}
        label="View"
      />
    ),
    names: [
      'segmented',
      'segmented__label',
      'segmented__option',
      'segmented__thumb',
    ],
  },
  {
    component: 'Select',
    element: (
      <Select
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    opens: 'combobox',
    names: [
      'field__fold',
      'field__notes',
      'field__slot',
      'icon__shape',
      'layer',
      'listbox',
      'listbox__scroller',
      'option',
      'option__label',
      'option__state',
      'option__text',
      'scroll-area',
      'scroll-area__bar',
      'scroll-area__content',
      'scroll-area__corner',
      'scroll-area__thumb',
      'scroll-area__viewport',
      'select',
      'select__control',
      'select__ghost',
      'select__label',
      'select__mark',
      'select__value',
      'select__values',
    ],
  },
  {
    component: 'SignaturePad',
    element: (
      <SignaturePad
        value={[]}
        onValueChange={ignore}
        label="Sign"
      />
    ),
    names: [
      'button',
      'button__label',
      'field__fold',
      'field__label',
      'field__notes',
      'field__slot',
      'signature-pad',
      'signature-pad__clear',
      'signature-pad__frame',
      'signature-pad__guide',
      'signature-pad__ink',
      'signature-pad-field',
    ],
  },
  {
    component: 'Slider',
    element: (
      <Slider
        value={40}
        onValueChange={ignore}
        label="Volume"
      />
    ),
    names: [
      'field__fold',
      'field__notes',
      'field__slot',
      'lens',
      'lens__clip',
      'lens__copy',
      'lens__cover',
      'lens__defs',
      'lens__rim',
      'lens__scene',
      'slider',
      'slider__copy',
      'slider__copy-fill',
      'slider__fill',
      'slider__label',
      'slider__rail',
      'slider__thumb',
      'slider-field',
      'slider-row',
    ],
  },
  {
    component: 'Switch',
    element: (
      <Switch
        checked
        onCheckedChange={ignore}
        label="Indexing"
      />
    ),
    names: [
      'field__fold',
      'field__notes',
      'field__slot',
      'lens',
      'lens__clip',
      'lens__copy',
      'lens__cover',
      'lens__defs',
      'lens__rim',
      'lens__scene',
      'switch',
      'switch__copy',
      'switch__name',
      'switch__rail',
      'switch__text',
      'switch__thumb',
      'switch-root',
    ],
  },
  {
    component: 'TagsInput',
    element: (
      <TagsInput
        value={one}
        onValueChange={ignore}
        label="Tags"
      />
    ),
    names: [
      'field',
      'field__fold',
      'field__label',
      'field__notes',
      'field__shell',
      'field__slot',
      'icon__shape',
      'tags-input__clear',
      'tags-input__clear-disc',
      'tags-input__control',
      'tags-input__input',
      'tags-input__tag',
      'tags-input__tag-body',
      'tags-input__tag-control',
      'tags-input__tag-remove',
      'tags-input__tag-text',
      'tags-input__tags',
    ],
  },
  {
    component: 'Textarea',
    element: (
      <Textarea
        value="Hi"
        onValueChange={ignore}
        label="Bio"
      />
    ),
    names: [
      'field',
      'field__fold',
      'field__label',
      'field__notes',
      'field__shell',
      'field__slot',
      'textarea__control',
    ],
  },
  {
    component: 'TimePicker',
    element: (
      <TimePicker
        label="At"
        value={null}
        onValueChange={ignore}
      />
    ),
    opens: 'button',
    names: [
      'date-input',
      'date-input__input',
      'date-input__literal',
      'date-input__segment',
      'date-input-field',
      'field__fold',
      'field__label',
      'field__notes',
      'field__shell',
      'field__slot',
      'icon__shape',
      'layer',
      'segmented',
      'segmented__label',
      'segmented__option',
      'segmented__thumb',
      'time-dial',
      'time-dial__dot',
      'time-dial__face',
      'time-dial__figure',
      'time-dial__hand',
      'time-dial__head',
      'time-dial__lit',
      'time-dial__number',
      'time-dial__numbers',
      'time-dial__plain',
      'time-dial__separator',
      'time-dial__slider',
      'time-dial__time',
      'time-picker',
      'time-picker__panel',
      'time-picker__trigger',
    ],
  },
  {
    component: 'ToggleGroup',
    element: (
      <ToggleGroup
        items={options}
        value={one}
        onValueChange={ignore}
        label="Marks"
      />
    ),
    names: [
      'field__fold',
      'field__notes',
      'field__slot',
      'toggle-group',
      'toggle-group__item',
      'toggle-group-field',
    ],
  },
  {
    component: 'BottomNavigation',
    element: (
      <BottomNavigation
        items={links}
        label="Main"
        current="/one"
      />
    ),
    names: [
      'bottom-navigation',
      'bottom-navigation__icon',
      'bottom-navigation__item',
      'bottom-navigation__label',
      'bottom-navigation__link',
      'bottom-navigation__list',
      'bottom-navigation__mark',
    ],
  },
  {
    component: 'Breadcrumb',
    element: <Breadcrumb items={crumbs} label="Path" />,
    names: [
      'breadcrumb',
      'breadcrumb__crumb',
      'breadcrumb__here',
      'breadcrumb__link',
      'breadcrumb__list',
      'breadcrumb__separator',
      'icon__shape',
    ],
  },
  {
    component: 'Menu',
    element: (
      <Menu
        items={menu}
        onSelect={ignore}
        trigger="More"
      />
    ),
    opens: 'button',
    names: [
      'button',
      'button__label',
      'layer',
      'menu',
      'menu__label',
      'menu__label-text',
      'menu__scroller',
      'menu__separator',
      'option',
      'option__label',
      'option__text',
      'scroll-area',
      'scroll-area__bar',
      'scroll-area__content',
      'scroll-area__corner',
      'scroll-area__thumb',
      'scroll-area__viewport',
    ],
  },
  {
    component: 'NavigationMenu',
    element: <NavigationMenu items={groups} label="Main" />,
    names: [
      'icon__shape',
      'navigation-menu',
      'navigation-menu__chevron',
      'navigation-menu__detail',
      'navigation-menu__entry',
      'navigation-menu__item',
      'navigation-menu__link',
      'navigation-menu__list',
      'navigation-menu__panel',
      'navigation-menu__viewport',
    ],
  },
  {
    component: 'Pagination',
    element: (
      <Pagination
        page={5}
        count={200}
        onPageChange={ignore}
        label="Pages"
        pageSizeOptions={sizes}
        onPageSizeChange={ignore}
      />
    ),
    names: [
      'button',
      'button__label',
      'field__fold',
      'field__notes',
      'field__slot',
      'icon__shape',
      'layer',
      'listbox',
      'listbox__scroller',
      'option',
      'option__label',
      'option__state',
      'option__text',
      'pagination',
      'pagination__gap',
      'pagination__mark',
      'pagination__number',
      'pagination__pages',
      'pagination__range',
      'pagination__size',
      'pagination__start',
      'scroll-area',
      'scroll-area__bar',
      'scroll-area__content',
      'scroll-area__corner',
      'scroll-area__thumb',
      'scroll-area__viewport',
      'select',
      'select__control',
      'select__ghost',
      'select__label',
      'select__mark',
      'select__value',
      'select__values',
    ],
  },
  {
    component: 'Sidebar',
    element: (
      <Sidebar
        groups={sections}
        label="Main"
        header="Burni"
        footer="v1"
      />
    ),
    names: [
      'section-header',
      'section-header__label',
      'section-header__title',
      'sidebar',
      'sidebar__body',
      'sidebar__footer',
      'sidebar__group',
      'sidebar__header',
      'sidebar__heading',
      'sidebar__icon',
      'sidebar__label',
      'sidebar__link',
      'sidebar__list',
    ],
  },
  {
    component: 'SkipNav',
    element: <SkipNav targetId="main" />,
    names: [
      'skip-nav',
    ],
  },
  {
    component: 'TableOfContents',
    element: <TableOfContents items={headings} />,
    names: [
      'table-of-contents',
      'table-of-contents__item',
      'table-of-contents__link',
      'table-of-contents__list',
      'table-of-contents__mark',
      'table-of-contents__rail',
      'table-of-contents__title',
    ],
  },
  {
    component: 'Tabs',
    element: (
      <Tabs
        items={options}
        value="one"
        onValueChange={ignore}
        label="Views"
      >
        Body
      </Tabs>
    ),
    names: [
      'tabs',
      'tabs__indicator',
      'tabs__label',
      'tabs__list',
      'tabs__trigger',
    ],
  },
  {
    component: 'Accordion',
    element: <Accordion items={rows} />,
    names: [
      'accordion',
      'accordion__body',
      'accordion__fold',
      'accordion__heading',
      'accordion__item',
      'accordion__mark',
      'accordion__meta',
      'accordion__panel',
      'accordion__trigger',
      'icon__shape',
    ],
  },
  {
    component: 'Avatar',
    element: <Avatar name="Ada Lovelace" src={picture} />,
    names: [
      'avatar',
      'avatar__fallback',
      'avatar__image',
    ],
  },
  {
    component: 'Badge',
    element: <Badge>New</Badge>,
    names: [
      'badge',
    ],
  },
  {
    component: 'BarRow',
    element: (
      <BarRow
        label="Cost"
        rows={bars}
        formatValue={String}
      />
    ),
    names: [
      'bar',
      'bar__fill',
      'bar__label',
      'bar__label-cell',
      'bar__qualifier',
      'bar__track',
      'bar__trailing',
      'bar__value',
      'bars',
    ],
  },
  {
    component: 'CodeBlock',
    element: (
      <CodeBlock
        code="let a = 1;"
        language="ts"
        addedLines={added}
      />
    ),
    names: [
      'button',
      'button__label',
      'clipboard',
      'clipboard__copied',
      'clipboard__copy',
      'clipboard__marks',
      'clipboard__status',
      'code-block',
      'code-block__body',
      'code-block__code',
      'code-block__copy',
      'code-block__diff-sign',
      'code-block__head',
      'code-block__language',
      'code-block__line',
      'code-block__text',
      'code-token',
      'icon__shape',
      'icon-button',
      'layer',
      'popup__arrow',
      'popup__arrow-tip',
      'tooltip',
    ],
  },
  {
    component: 'CodeLine',
    element: <CodeLine text="let a = 1;" language="ts" />,
    names: [
      'button',
      'button__label',
      'clipboard',
      'clipboard__copied',
      'clipboard__copy',
      'clipboard__marks',
      'clipboard__status',
      'code-line',
      'code-line__copy',
      'code-line__text',
      'code-token',
      'icon__shape',
      'icon-button',
      'layer',
      'popup__arrow',
      'popup__arrow-tip',
      'tooltip',
    ],
  },
  {
    component: 'Diff',
    element: <Diff hunks={hunks} />,
    names: [
      'diff',
      'diff__added',
      'diff__body',
      'diff__code',
      'diff__file',
      'diff__head',
      'diff__line',
      'diff__name',
      'diff__number',
      'diff__range',
      'diff__removed',
      'diff__sign',
      'diff__text',
    ],
  },
  {
    component: 'Disclosure',
    element: (
      <Disclosure
        summary="Calls"
        meta="3"
        defaultOpen
      >
        Body
      </Disclosure>
    ),
    names: [
      'disclosure',
      'disclosure__body',
      'disclosure__fold',
      'disclosure__mark',
      'disclosure__meta',
      'disclosure__panel',
      'disclosure__trigger',
      'icon__shape',
    ],
  },
  {
    component: 'EmptyState',
    element: (
      <EmptyState
        title="Nothing"
        hint="Yet"
        icon="0"
      />
    ),
    names: [
      'empty-state',
      'empty-state__hint',
      'empty-state__mark',
      'empty-state__title',
    ],
  },
  {
    component: 'Marquee',
    element: <Marquee items={moving} label="Logos" />,
    names: [
      'marquee',
      'marquee__content',
      'marquee__item',
      'marquee__viewport',
    ],
  },
  {
    component: 'MetricCard',
    element: (
      <MetricCard
        label="Cost"
        value="$3"
        hint="Today"
        icon="$"
      />
    ),
    names: [
      'card',
      'metric-card',
      'metric-card__figure',
      'metric-card__hint',
      'metric-card__icon',
      'metric-card__label',
      'metric-card__value',
    ],
  },
  {
    component: 'OutputBlock',
    element: <OutputBlock label="Log" text="done" />,
    names: [
      'button',
      'button__label',
      'clipboard',
      'clipboard__copied',
      'clipboard__copy',
      'clipboard__marks',
      'clipboard__status',
      'code-line',
      'code-line__copy',
      'code-line__text',
      'icon__shape',
      'icon-button',
      'layer',
      'output-block',
      'output-block__body',
      'output-block__label',
      'popup__arrow',
      'popup__arrow-tip',
      'tooltip',
    ],
  },
  {
    component: 'Prose',
    element: <Prose>Words</Prose>,
    names: [
      'prose',
    ],
  },
  {
    component: 'QRCode',
    element: <QRCode value="https://burni.dev" label="Link" />,
    names: [
      'qr-code',
      'qr-code__frame',
    ],
  },
  {
    component: 'Status',
    element: <Status icon="!">Live</Status>,
    names: [
      'status',
      'status__icon',
    ],
  },
  {
    component: 'Timer',
    element: <Timer label="Uptime" />,
    names: [
      'button',
      'button__label',
      'timer',
      'timer__controls',
      'timer__status',
      'timer__time',
      'timer__word',
    ],
  },
  {
    component: 'Alert',
    element: (
      <Alert
        title="Careful"
        action="Undo"
        onDismiss={ignore}
      >
        Words
      </Alert>
    ),
    names: [
      'alert',
      'alert__action',
      'alert__body',
      'alert__close',
      'alert__content',
      'alert__mark',
      'alert__text',
      'alert__title',
      'button',
      'button__label',
      'icon__shape',
      'icon-button',
      'layer',
      'popup__arrow',
      'popup__arrow-tip',
      'tooltip',
    ],
  },
  {
    component: 'Loader',
    element: <Loader label="Loading" />,
    names: [
      'loader',
      'loader__mark',
      'loader__stage',
      'spinner',
      'spinner__arc',
      'spinner__groove',
      'spinner__ring',
    ],
  },
  {
    component: 'ProgressCircular',
    element: <ProgressCircular value={40} label="Upload" />,
    names: [
      'progress-circular',
      'progress-circular__circle',
      'progress-circular__label',
      'progress-circular__range',
      'progress-circular__track',
    ],
  },
  {
    component: 'ProgressLinear',
    element: <ProgressLinear value={40} label="Upload" />,
    names: [
      'progress',
      'progress__head',
      'progress__label',
      'progress__range',
      'progress__track',
    ],
  },
  {
    component: 'Skeleton',
    element: <Skeleton />,
    names: [
      'skeleton',
    ],
  },
  {
    component: 'Spinner',
    element: <Spinner />,
    names: [
      'spinner',
      'spinner__arc',
      'spinner__groove',
      'spinner__ring',
    ],
  },
  {
    component: 'Button',
    element: <Button busy>Save</Button>,
    names: [
      'button',
      'button__busy',
      'button__label',
      'spinner',
      'spinner__arc',
      'spinner__groove',
      'spinner__ring',
    ],
  },
  {
    component: 'ButtonGroup',
    element: <ButtonGroup label="Edit"><Button>Cut</Button></ButtonGroup>,
    names: [
      'button',
      'button__label',
      'button-group',
    ],
  },
  {
    component: 'Clipboard',
    element: <Clipboard value="x" />,
    names: [
      'button',
      'button__label',
      'clipboard',
      'clipboard__copied',
      'clipboard__copy',
      'clipboard__marks',
      'clipboard__status',
      'icon__shape',
      'icon-button',
      'layer',
      'popup__arrow',
      'popup__arrow-tip',
      'tooltip',
    ],
  },
  {
    component: 'IconButton',
    element: <IconButton label="Close">x</IconButton>,
    names: [
      'button',
      'button__label',
      'icon-button',
      'layer',
      'popup__arrow',
      'popup__arrow-tip',
      'tooltip',
    ],
  },
  {
    component: 'LinkOverlay',
    element: <LinkOverlay href="/one">One</LinkOverlay>,
    names: [
      'link-overlay',
    ],
  },
  {
    component: 'Toggle',
    element: (
      <Toggle
        pressed
        onPressedChange={ignore}
        label="Bold"
      />
    ),
    names: [
      'field__fold',
      'field__notes',
      'field__slot',
      'toggle',
      'toggle-field',
    ],
  },
  {
    component: 'AspectRatio',
    element: <AspectRatio>Box</AspectRatio>,
    names: [
      'aspect',
    ],
  },
  {
    component: 'Card',
    element: <Card title="Plan" action="Edit">Words</Card>,
    names: [
      'card',
      'card__head',
      'card__title',
    ],
  },
  {
    component: 'DividerLabel',
    element: <DividerLabel label="Or" />,
    names: [
      'divider-label',
      'divider-label__rule',
      'divider-label__text',
    ],
  },
  {
    component: 'Eyebrow',
    element: <Eyebrow>New</Eyebrow>,
    names: [
      'eyebrow',
    ],
  },
  {
    component: 'PaneDivider',
    element: <PaneDivider panes={panes} label="Width" />,
    names: [
      'panes',
      'panes__grip',
      'panes__handle',
      'panes__pane',
    ],
  },
  {
    component: 'Panel',
    element: <Panel title="Plan">Words</Panel>,
    names: [
      'card',
      'panel',
      'panel__title',
    ],
  },
  {
    component: 'ResizeHandle',
    element: (
      <ResizeHandle
        label="Width"
        size={200}
        minSize={100}
        maxSize={300}
        onResize={ignore}
      />
    ),
    names: [
      'resize-handle',
      'resize-handle__grip',
    ],
  },
  {
    component: 'ScrollArea',
    element: <ScrollArea label="Log">Words</ScrollArea>,
    names: [
      'scroll-area',
      'scroll-area__bar',
      'scroll-area__content',
      'scroll-area__corner',
      'scroll-area__thumb',
      'scroll-area__viewport',
    ],
  },
  {
    component: 'SectionHeader',
    element: (
      <SectionHeader
        label="Keys"
        icon="#"
        count={3}
        action="Add"
      />
    ),
    names: [
      'section-header',
      'section-header__action',
      'section-header__count',
      'section-header__label',
      'section-header__mark',
      'section-header__title',
    ],
  },
  {
    component: 'Stack',
    element: <Stack>Words</Stack>,
    names: [
      'stack',
    ],
  },
  {
    component: 'Dialog',
    element: (
      <Dialog
        open
        onClose={ignore}
        title="Plan"
        note="Now"
        footer="Done"
      >
        Words
      </Dialog>
    ),
    names: [
      'dialog',
      'dialog__body',
      'dialog__foot',
      'dialog__head',
      'dialog__heading',
      'dialog__note',
      'dialog__positioner',
      'dialog__scrim',
      'dialog__title',
      'layer',
    ],
  },
  {
    component: 'Drawer',
    element: (
      <Drawer
        open
        onClose={ignore}
        title="Plan"
        note="Now"
        footer="Done"
      >
        Words
      </Drawer>
    ),
    names: [
      'button',
      'button__label',
      'drawer',
      'drawer__body',
      'drawer__foot',
      'drawer__head',
      'drawer__heading',
      'drawer__note',
      'drawer__positioner',
      'drawer__scrim',
      'drawer__title',
      'icon__shape',
      'icon-button',
      'layer',
      'popup__arrow',
      'popup__arrow-tip',
      'tooltip',
    ],
  },
  {
    component: 'FloatingPanel',
    element: (
      <FloatingPanel
        open
        onClose={ignore}
        title="Plan"
      >
        Words
      </FloatingPanel>
    ),
    names: [
      'button',
      'button__label',
      'floating-panel',
      'floating-panel__actions',
      'floating-panel__body',
      'floating-panel__corner',
      'floating-panel__drag',
      'floating-panel__edge',
      'floating-panel__head',
      'floating-panel__positioner',
      'floating-panel__stages',
      'floating-panel__title',
      'icon__shape',
      'icon-button',
      'layer',
      'popup__arrow',
      'popup__arrow-tip',
      'tooltip',
    ],
  },
  {
    component: 'Popover',
    element: (
      <Popover
        trigger="Filter"
        title="Plan"
        note="Now"
      >
        Words
      </Popover>
    ),
    opens: 'button',
    names: [
      'button',
      'button__label',
      'icon__shape',
      'layer',
      'popover',
      'popover__body',
      'popover__close',
      'popover__head',
      'popover__note',
      'popover__title',
      'popup__arrow',
      'popup__arrow-tip',
    ],
  },
];

const everything = range(300)
  .map((index) => {
    const option = { value: String(index), label: `Row ${String(index)}` };

    return option;
  });

const described = [{
  value: 'one',
  label: 'One',
  detail: 'First',
  icon: '1',
}];

const places = [
  { label: 'Team' },
  { label: 'Log', onClick: ignore },
  { label: 'Here' },
];

const Teller: FC = () => {
  const toast = useToast();

  return (
    <button
      type="button"
      onClick={() => {
        toast.push({
          text: 'Saved',
          detail: 'Just now',
          action: 'Undo',
        });
      }}
    >
      Tell
    </button>
  );
};

const Cell = proseElements.table;
const Fence = proseElements.pre;
const Box = proseElements.input;

const showMonths = async (): Promise<void> => {
  const user = userEvent.setup();

  await user.click(screen.getByText('May 2026'));
};

const typeOne = async (): Promise<void> => {
  const user = userEvent.setup();

  await user.type(screen.getByRole('combobox'), 'on');
};

// Names that only a state of the component draws.
const STATES: readonly State[] = [
  {
    component: 'Diff',
    state: 'with a changed line',
    element: <Diff hunks={hunks} />,
    names: ['diff__number', 'diff__sign'],
  },
  {
    component: 'OutputBlock',
    state: 'around content of its own',
    element: <OutputBlock label="Log" text="done">Words</OutputBlock>,
    names: ['output-block__well', 'output-block__copy'],
  },
  {
    component: 'Prose',
    state: 'with a table, a fence and a task',
    element: (
      <Prose>
        <Cell><tbody /></Cell>
        <Fence><code>x</code></Fence>
        <Box checked />
      </Prose>
    ),
    names: [
      'prose__scroll',
      'prose__table',
      'prose__pre',
      'prose__input',
    ],
  },
  {
    component: 'Loader',
    state: 'with an icon',
    element: <Loader label="Loading" icon="x" />,
    names: ['loader__glyph'],
  },
  {
    component: 'Toast',
    state: 'with a detail and an action',
    element: <ToastProvider closeLabel="Close"><Teller /></ToastProvider>,
    opens: 'button',
    names: [
      'toast-stack',
      'toast__icon',
      'toast__body',
      'toast__text',
      'toast__detail',
      'toast__action',
      'toast__close',
    ],
  },
  {
    component: 'Autocomplete',
    state: 'with no match',
    element: (
      <Autocomplete
        options={[]}
        value={null}
        onValueChange={ignore}
        label="City"
      />
    ),
    names: ['listbox__empty'],
  },
  {
    component: 'Autocomplete',
    state: 'while it loads',
    element: (
      <Autocomplete
        options={[]}
        value={null}
        onValueChange={ignore}
        label="City"
        loading
      />
    ),
    names: ['listbox__loading'],
  },
  {
    component: 'Select',
    state: 'with more rows than it draws',
    element: (
      <Select
        options={everything}
        value={null}
        onValueChange={ignore}
        label="Row"
        async
      />
    ),
    tall: true,
    opens: 'combobox',
    names: ['listbox__sizer', 'listbox__row'],
  },
  {
    component: 'Select',
    state: 'with described options',
    element: (
      <Select
        options={described}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    names: ['option__icon', 'option__detail'],
  },
  {
    component: 'Calendar',
    state: 'that is only read',
    element: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
        readOnly
      />
    ),
    names: ['calendar__title'],
  },
  {
    component: 'NativeSelect',
    state: 'with nothing chosen',
    element: (
      <NativeSelect
        options={options}
        value={null}
        onValueChange={ignore}
        label="Plan"
      />
    ),
    names: ['select__option'],
  },
  {
    component: 'Breadcrumb',
    state: 'with steps that are not links',
    element: <Breadcrumb items={places} label="Path" />,
    names: ['breadcrumb__step', 'breadcrumb__link'],
  },
  {
    component: 'Pagination',
    state: 'made compact',
    element: (
      <Pagination
        page={2}
        count={200}
        onPageChange={ignore}
        label="Pages"
        compact
      />
    ),
    names: ['pagination__count', 'pagination__number'],
  },
  {
    component: 'Prose',
    state: 'with a fence that is already coloured',
    element: <Prose><Fence><code><b>x</b></code></Fence></Prose>,
    names: ['prose__pre'],
  },
  {
    component: 'ProgressCircular',
    state: 'with its value',
    element: (
      <ProgressCircular
        value={40}
        label="Upload"
        showValue
      />
    ),
    names: ['progress-circular__value'],
  },
  {
    component: 'ProgressLinear',
    state: 'with its value',
    element: (
      <ProgressLinear
        value={40}
        label="Upload"
        showValue
      />
    ),
    names: ['progress__value'],
  },
  {
    component: 'Slider',
    state: 'with its value',
    element: (
      <Slider
        value={40}
        onValueChange={ignore}
        label="Turn"
        formatValue={String}
      />
    ),
    names: ['slider__value'],
  },
  {
    component: 'AngleSlider',
    state: 'with its value',
    element: (
      <AngleSlider
        value={90}
        onValueChange={ignore}
        label="Turn"
        formatValue={String}
      />
    ),
    names: ['angle-slider__value'],
  },
  {
    component: 'Calendar',
    state: 'showing its months',
    element: (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
      />
    ),
    does: showMonths,
    names: ['calendar__table', 'calendar__slot'],
  },
  {
    component: 'ColorPicker',
    state: 'with a swatch chosen',
    element: (
      <ColorPicker
        value="#00ff00"
        onValueChange={ignore}
        label="Accent"
        swatches={swatches}
      />
    ),
    opens: 'button',
    names: ['color-picker__dot'],
  },
  {
    component: 'Tabs',
    state: 'with a panel of its own',
    element: (
      <Tabs
        items={options}
        value="one"
        onValueChange={ignore}
        label="Views"
      >
        <TabsPanel value="one">Body</TabsPanel>
      </Tabs>
    ),
    names: ['tabs__panel'],
  },
  {
    component: 'Drawer',
    state: 'from the bottom',
    element: (
      <Drawer
        open
        onClose={ignore}
        title="Plan"
        side="bottom"
      >
        Words
      </Drawer>
    ),
    names: ['drawer__grip'],
  },
  {
    component: 'Select',
    state: 'with its rows in groups',
    element: (
      <Select
        options={grouped}
        value="one"
        onValueChange={ignore}
        label="Plan"
      />
    ),
    names: ['optgroup__label'],
  },
  {
    component: 'Autocomplete',
    state: 'with a word typed',
    element: (
      <Autocomplete
        options={options}
        value={null}
        onValueChange={ignore}
        label="City"
      />
    ),
    does: typeOne,
    names: ['option__match'],
  },
  {
    component: 'Menu',
    state: 'with a shortcut',
    element: (
      <Menu
        items={shortcuts}
        onSelect={ignore}
        trigger="Edit"
      />
    ),
    opens: 'button',
    names: ['option__hint'],
  },
  {
    component: 'Material',
    state: 'around an app',
    element: <Material>Words</Material>,
    names: ['material-root'],
  },
];

const press = (role: Sample['opens']): void => {
  if (role !== undefined) {
    const [opener] = screen.getAllByRole(role);

    fireEvent.click(opener ?? document.body);
  }
};

// A mark that is only drawn, an icon or a filter, is styled through the part that holds it.
const WORN = '[class]:not(svg, svg *)';

const unnamed = (): string[] => {
  const worn = [...document.querySelectorAll(WORN)];

  return worn
    .filter((element) => {
      return !element.className.includes('burni-');
    })
    .map((element) => {
      return element.outerHTML.slice(0, 160);
    });
};

const publicNames = (): string[] => {
  const classes = [...document.querySelectorAll('[class]')]
    .flatMap((element) => {
      const worn = [...element.classList];

      return worn;
    })
    .filter((name) => {
      return name.startsWith('burni-');
    })
    .map((name) => {
      return name.slice('burni-'.length);
    });
  const names = [...new Set(classes)];

  return names
    .sort((left, right) => {
      return left.localeCompare(right);
    });
};

// An app styles the kit by these names, so one that goes missing breaks it without an error.
describe('The class names an app can style', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(SAMPLES)('has those of $component', ({
    element,
    opens,
    names,
  }) => {
    render(element);

    press(opens);

    const found = publicNames();
    const nameless = unnamed();

    expect(found).toEqual(names);
    expect(nameless).toEqual([]);
  });

  it.each(STATES)('has those of $component $state', async ({
    element,
    opens,
    tall = false,
    does,
    names,
  }) => {
    if (tall) {
      vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400);
    }

    render(element);

    press(opens);

    await does?.();

    await waitFor(() => {
      const found = publicNames();

      expect(found).toEqual(expect.arrayContaining([...names]));
    });

    const nameless = unnamed();

    expect(nameless).toEqual([]);
  });
});
