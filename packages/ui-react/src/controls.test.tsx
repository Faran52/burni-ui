import {
  angleSliderStyles,
  calendarStyles,
  checkboxStyles,
  colorPickerStyles,
  editableStyles,
  field,
  fieldsetStyles,
  fileUploadStyles,
  imageCropperStyles,
  inputGroupStyles,
  inputStyles,
  listboxStyles,
  part,
  passwordInputStyles,
  pinInputStyles,
  radioGroupStyles,
  ratingGroupStyles,
  reset,
  selectStyles,
  signaturePadStyles,
  sliderStyles,
  type StyleArg,
  switchStyles,
  tagsInputStyles,
  textareaStyles,
  toggleGroupStyles,
  track,
} from '@burni-ui/design';
import { AngleSlider } from '@components/inputs/angle-slider/AngleSlider.tsx';
import { Autocomplete } from '@components/inputs/autocomplete/Autocomplete.tsx';
import { Calendar } from '@components/inputs/calendar/Calendar.tsx';
import { Checkbox } from '@components/inputs/checkbox/Checkbox.tsx';
import { ColorPicker } from '@components/inputs/color-picker/ColorPicker.tsx';
import { DateInput } from '@components/inputs/date-input/DateInput.tsx';
import { Editable } from '@components/inputs/editable/Editable.tsx';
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
import { ToggleGroup } from '@components/inputs/toggle-group/ToggleGroup.tsx';
import {
  Material,
  type MaterialProps,
} from '@components/layout/material/Material.tsx';
import { CalendarDate } from '@internationalized/date';
import { cleanup, render } from '@testing-library/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import type { ReactElement } from 'react';

interface Props {
  readonly hideLabel?: boolean;
  readonly disabled?: boolean;
  readonly readOnly?: boolean;
  readonly error?: string;
  readonly fill?: boolean;
  readonly size?: 'sm' | 'md';
  readonly orientation?: 'horizontal' | 'vertical';
  readonly animated?: boolean;
  readonly edit?: boolean;
  readonly literal?: boolean;
  readonly resizable?: boolean;
  readonly allowHalf?: boolean;
  readonly cropShape?: 'rectangle' | 'circle';
  readonly origin?: 'start' | 'center' | 'end';
  readonly thumbAlignment?: 'center' | 'contain';
  readonly before?: string;
  readonly defaultOpen?: boolean;
  readonly reason?: string;
  readonly busy?: boolean;
}

interface Look {
  readonly component: string;
  readonly look: string;
  readonly part: string;
  readonly wears: StyleArg;
  readonly when?: Props;
  readonly otherwise?: Props;
  readonly within?: Omit<MaterialProps, 'children'>;
}

interface Chosen {
  readonly component: string;
  readonly look: string;
  readonly part: string;
  readonly wears: StyleArg;
  readonly props?: Props;
  readonly within?: Look['within'];
  readonly expected: readonly boolean[];
}

const ignore = vi.fn();

const options = [
  {
    value: 'one',
    label: 'One',
  },
  {
    value: 'two',
    label: 'Two',
  },
];

const one = ['one'];

const code = ['1', ''];

const picture = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

const day = new CalendarDate(2026, 5, 4);

const days = [day];

const CONTROLS: Readonly<Record<string, (props: Props) => ReactElement>> = {
  AngleSlider: (props) => {
    return (
      <AngleSlider
        value={90}
        onValueChange={ignore}
        label="Turn"
        {...props}
      />
    );
  },
  Autocomplete: (props) => {
    return (
      <Autocomplete
        options={options}
        value={null}
        onValueChange={ignore}
        label="City"
        {...props}
      />
    );
  },
  Calendar: (props) => {
    return (
      <Calendar
        value={days}
        onValueChange={ignore}
        label="Day"
        {...props}
      />
    );
  },
  Checkbox: (props) => {
    return (
      <Checkbox
        checked
        onCheckedChange={ignore}
        label="Archived"
        {...props}
      />
    );
  },
  ColorPicker: (props) => {
    return (
      <ColorPicker
        value="#ff0000"
        onValueChange={ignore}
        label="Accent"
        {...props}
      />
    );
  },
  DateInput: (props) => {
    return (
      <DateInput
        value={null}
        onValueChange={ignore}
        label="Start"
        {...props}
      />
    );
  },
  Editable: (props) => {
    return (
      <Editable
        value="Draft"
        onValueChange={ignore}
        label="Title"
        {...props}
      />
    );
  },
  Fieldset: (props) => {
    return <Fieldset label="Address" {...props}>Street</Fieldset>;
  },
  FileUpload: (props) => {
    return (
      <FileUpload
        value={[]}
        onValueChange={ignore}
        label="Files"
        {...props}
      />
    );
  },
  ImageCropper: (props) => {
    return (
      <ImageCropper
        src={picture}
        label="Portrait"
        {...props}
      />
    );
  },
  Input: (props) => {
    return (
      <Input
        value="Ada"
        onValueChange={ignore}
        label="Name"
        {...props}
      />
    );
  },
  InputGroup: (props) => {
    return (
      <InputGroup
        label="Price"
        error="Too low"
        {...props}
      >
        <Input
          value="5"
          onValueChange={ignore}
          label="Amount"
        />
      </InputGroup>
    );
  },
  Listbox: (props) => {
    return (
      <Listbox
        options={options}
        value={one}
        onValueChange={ignore}
        label="Views"
        {...props}
      />
    );
  },
  NativeSelect: (props) => {
    return (
      <NativeSelect
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
        {...props}
      />
    );
  },
  NumberInput: (props) => {
    return (
      <NumberInput
        value="3"
        onValueChange={ignore}
        label="Seats"
        {...props}
      />
    );
  },
  PasswordInput: (props) => {
    return (
      <PasswordInput
        value="x"
        onValueChange={ignore}
        label="Password"
        {...props}
      />
    );
  },
  PinInput: (props) => {
    return (
      <PinInput
        value={code}
        count={2}
        onValueChange={ignore}
        label="Code"
        {...props}
      />
    );
  },
  RadioGroup: (props) => {
    return (
      <RadioGroup
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
        {...props}
      />
    );
  },
  RatingGroup: (props) => {
    return (
      <RatingGroup
        value={2}
        onValueChange={ignore}
        label="Rating"
        {...props}
      />
    );
  },
  SegmentedControl: (props) => {
    return (
      <SegmentedControl
        options={options}
        value="one"
        onValueChange={ignore}
        label="View"
        {...props}
      />
    );
  },
  Select: (props) => {
    return (
      <Select
        options={options}
        value="one"
        onValueChange={ignore}
        label="Plan"
        {...props}
      />
    );
  },
  SignaturePad: (props) => {
    return (
      <SignaturePad
        value={[]}
        onValueChange={ignore}
        label="Sign"
        {...props}
      />
    );
  },
  Slider: (props) => {
    return (
      <Slider
        value={40}
        onValueChange={ignore}
        label="Volume"
        {...props}
      />
    );
  },
  Switch: (props) => {
    return (
      <Switch
        checked
        onCheckedChange={ignore}
        label="Indexing"
        {...props}
      />
    );
  },
  TagsInput: (props) => {
    return (
      <TagsInput
        value={one}
        onValueChange={ignore}
        label="Tags"
        {...props}
      />
    );
  },
  Textarea: (props) => {
    return (
      <Textarea
        value="Hi"
        onValueChange={ignore}
        label="Bio"
        {...props}
      />
    );
  },
  ToggleGroup: (props) => {
    return (
      <ToggleGroup
        items={options}
        value={one}
        onValueChange={ignore}
        label="Marks"
        {...props}
      />
    );
  },
};

const wears = (element: Element, style: StyleArg): boolean => {
  return part('', style).className
    .trim()
    .split(' ')
    .every((name) => {
      return element.classList.contains(name);
    });
};

const draw = (component: string, props?: Props, surroundings?: Look['within']): void => {
  const Control = CONTROLS[component];

  if (Control === undefined) {
    throw new Error(`There is no ${component} to draw.`);
  }

  render(<Material {...surroundings}>{Control({ ...props })}</Material>);
};

const wornBy = (name: string, style: StyleArg): boolean[] => {
  const found = [...document.querySelectorAll(`.burni-${name}`)];

  return found
    .map((element) => {
      return wears(element, style);
    });
};

const hidden = [
  ['AngleSlider', 'field__label'],
  ['Autocomplete', 'field__label'],
  ['ColorPicker', 'field__label'],
  ['DateInput', 'field__label'],
  ['Editable', 'field__label'],
  ['FileUpload', 'field__label'],
  ['Listbox', 'listbox__label'],
  ['NativeSelect', 'select__label'],
  ['NumberInput', 'field__label'],
  ['PasswordInput', 'field__label'],
  ['PinInput', 'field__label'],
  ['RadioGroup', 'field__label'],
  ['RatingGroup', 'field__label'],
  ['Select', 'select__label'],
  ['SignaturePad', 'field__label'],
  ['Switch', 'switch__name'],
  ['TagsInput', 'field__label'],
]
  .map(([component = '', label = '']): Look => {
    const look: Look = {
      component,
      look: 'a label only a reader hears',
      part: label,
      when: { hideLabel: true },
      wears: reset.srOnly,
    };

    return look;
  });

const disabled: readonly Look[] = ([
  [
    'AngleSlider',
    'angle-slider',
    angleSliderStyles.disabled,
  ],
  [
    'Autocomplete',
    'input',
    field.disabled,
  ],
  [
    'Calendar',
    'calendar',
    calendarStyles.disabled,
  ],
  [
    'Checkbox',
    'checkbox',
    checkboxStyles.disabled,
  ],
  [
    'ColorPicker',
    'color-picker__trigger',
    field.disabled,
  ],
  [
    'Editable',
    'editable',
    editableStyles.disabled,
  ],
  [
    'Fieldset',
    'fieldset__body',
    fieldsetStyles.disabled,
  ],
  [
    'FileUpload',
    'file-upload',
    fileUploadStyles.disabled,
  ],
  [
    'Listbox',
    'listbox__well',
    listboxStyles.disabled,
  ],
  [
    'NativeSelect',
    'select__control',
    selectStyles.controlDisabled,
  ],
  [
    'PinInput',
    'pin-input__cell',
    pinInputStyles.cellDisabled,
  ],
  [
    'RadioGroup',
    'radio-group__option',
    radioGroupStyles.itemDisabled,
  ],
  [
    'RatingGroup',
    'rating-group',
    ratingGroupStyles.disabled,
  ],
  [
    'SegmentedControl',
    'segmented__option',
    track.itemDisabled,
  ],
  [
    'Select',
    'select__control',
    selectStyles.controlDisabled,
  ],
  [
    'SignaturePad',
    'signature-pad',
    signaturePadStyles.disabled,
  ],
  [
    'Slider',
    'slider',
    sliderStyles.disabled,
  ],
  [
    'Switch',
    'switch',
    switchStyles.trackDisabled,
  ],
  [
    'ToggleGroup',
    'toggle-group__item',
    track.itemDisabled,
  ],
] as const)
  .map(([
    component,
    name,
    style,
  ]) => {
    const look: Look = {
      component,
      look: 'a control that is off',
      part: name,
      when: { disabled: true },
      wears: style,
    };

    return look;
  });

const readOnly: readonly Look[] = ([
  [
    'AngleSlider',
    'angle-slider',
    angleSliderStyles.readOnly,
  ],
  [
    'AngleSlider',
    'angle-slider__thumb',
    angleSliderStyles.thumbReadOnly,
  ],
  [
    'ColorPicker',
    'color-picker__trigger',
    colorPickerStyles.triggerReadOnly,
  ],
  [
    'Editable',
    'editable__preview',
    editableStyles.previewReadOnly,
  ],
  [
    'RadioGroup',
    'radio-group__option',
    radioGroupStyles.itemReadOnly,
  ],
  [
    'RatingGroup',
    'rating-group__item',
    ratingGroupStyles.itemReadOnly,
  ],
  [
    'SignaturePad',
    'signature-pad',
    signaturePadStyles.readOnly,
  ],
  [
    'Slider',
    'slider',
    sliderStyles.readOnly,
  ],
  [
    'TagsInput',
    'tags-input__tag-body',
    tagsInputStyles.tagBodyPlain,
  ],
] as const)
  .map(([
    component,
    name,
    style,
  ]) => {
    const look: Look = {
      component,
      look: 'a value only to read',
      part: name,
      when: { readOnly: true },
      wears: style,
    };

    return look;
  });

const invalid: readonly Look[] = ([
  [
    'Autocomplete',
    'input',
    field.invalid,
  ],
  [
    'Checkbox',
    'checkbox__box',
    checkboxStyles.boxInvalid,
  ],
  [
    'ColorPicker',
    'color-picker__trigger',
    field.invalid,
  ],
  [
    'FileUpload',
    'file-upload__line',
    fileUploadStyles.lineInvalid,
  ],
  [
    'NativeSelect',
    'select__control',
    selectStyles.controlInvalid,
  ],
  [
    'PinInput',
    'pin-input__cell',
    pinInputStyles.cellInvalid,
  ],
  [
    'RadioGroup',
    'radio-group__dot',
    radioGroupStyles.dotInvalid,
  ],
  [
    'Select',
    'select__control',
    selectStyles.controlInvalid,
  ],
  [
    'SignaturePad',
    'signature-pad',
    signaturePadStyles.invalid,
  ],
  [
    'Switch',
    'switch__rail',
    switchStyles.railInvalid,
  ],
  [
    'Switch',
    'switch__copy',
    switchStyles.railInvalid,
  ],
] as const)
  .map(([
    component,
    name,
    style,
  ]) => {
    const look: Look = {
      component,
      look: 'a value with an error',
      part: name,
      when: { error: 'Not that one' },
      wears: style,
    };

    return look;
  });

const own: readonly Look[] = [
  {
    component: 'Editable',
    look: 'an invalid text while it is edited',
    part: 'editable__area',
    when: {
      edit: true,
      error: 'Too long',
    },
    otherwise: { edit: true },
    wears: editableStyles.areaInvalid,
  },
  {
    component: 'Editable',
    look: 'an invalid text only once it is edited',
    part: 'editable__area',
    when: {
      edit: true,
      error: 'Too long',
    },
    otherwise: { error: 'Too long' },
    wears: editableStyles.areaInvalid,
  },
  {
    component: 'Editable',
    look: 'a text being edited',
    part: 'editable__area',
    when: { edit: true },
    wears: editableStyles.areaEditing,
  },
  {
    component: 'Editable',
    look: 'a text that can be edited',
    part: 'editable__area',
    otherwise: { readOnly: true },
    wears: editableStyles.areaReady,
  },
  {
    component: 'Editable',
    look: 'the full width',
    part: 'editable__area',
    when: { fill: true },
    wears: editableStyles.areaFill,
  },
  {
    component: 'Editable',
    look: 'the full width of its text',
    part: 'editable__preview',
    when: { fill: true },
    wears: editableStyles.boxFill,
  },
  {
    component: 'Editable',
    look: 'the full width of its box',
    part: 'editable__control',
    when: { fill: true },
    wears: editableStyles.boxFill,
  },
  {
    component: 'InputGroup',
    look: 'its notes under the field, past what stands before it',
    part: 'input-group__notes',
    when: { before: '$' },
    wears: inputGroupStyles.notesSecond,
  },
  {
    component: 'Input',
    look: 'a literal text',
    part: 'input__control',
    when: { literal: true },
    wears: inputStyles.literal,
  },
  {
    component: 'ImageCropper',
    look: 'a round crop',
    part: 'image-cropper__crop',
    when: { cropShape: 'circle' },
    wears: imageCropperStyles.circle,
  },
  {
    component: 'NativeSelect',
    look: 'its mark level with a label in sight',
    part: 'select__mark',
    otherwise: { hideLabel: true },
    wears: selectStyles.markBelowLabel,
  },
  {
    component: 'NativeSelect',
    look: 'a small control',
    part: 'select__control',
    when: { size: 'sm' },
    wears: selectStyles.controlSm,
  },
  {
    component: 'Select',
    look: 'its mark level with a label in sight',
    part: 'select__mark',
    otherwise: { hideLabel: true },
    wears: selectStyles.markBelowLabel,
  },
  {
    component: 'Select',
    look: 'a small control',
    part: 'select__control',
    when: { size: 'sm' },
    wears: selectStyles.controlSm,
  },
  {
    component: 'Select',
    look: 'a control of the usual size',
    part: 'select__control',
    otherwise: { size: 'sm' },
    wears: selectStyles.controlMd,
  },
  {
    component: 'RadioGroup',
    look: 'options side by side',
    part: 'radio-group',
    when: { orientation: 'horizontal' },
    wears: radioGroupStyles.horizontal,
  },
  {
    component: 'ToggleGroup',
    look: 'items under each other',
    part: 'toggle-group',
    when: { orientation: 'vertical' },
    wears: toggleGroupStyles.vertical,
  },
  {
    component: 'SegmentedControl',
    look: 'the full width',
    part: 'segmented',
    when: { fill: true },
    wears: track.rootFill,
  },
  {
    component: 'SegmentedControl',
    look: 'options that share the full width',
    part: 'segmented__option',
    when: { fill: true },
    wears: track.itemFill,
  },
  {
    component: 'Slider',
    look: 'a thumb past the ends of its rail',
    part: 'slider',
    when: { thumbAlignment: 'center' },
    otherwise: { thumbAlignment: 'contain' },
    wears: sliderStyles.placeOver,
  },
  {
    component: 'Slider',
    look: 'a fill from the middle',
    part: 'slider',
    when: { origin: 'center' },
    wears: sliderStyles.fromCenter,
  },
  {
    component: 'Slider',
    look: 'a fill from the end',
    part: 'slider',
    when: { origin: 'end' },
    wears: sliderStyles.fromEnd,
  },
  {
    component: 'Switch',
    look: 'a switch with no label in sight',
    part: 'switch-root',
    when: { hideLabel: true },
    wears: switchStyles.rootBare,
  },
  {
    component: 'Switch',
    look: 'a busy switch as one that is off',
    part: 'switch',
    when: { busy: true },
    wears: switchStyles.trackDisabled,
  },
  {
    component: 'Textarea',
    look: 'a size nobody can drag',
    part: 'textarea__control',
    when: { resizable: false },
    otherwise: { resizable: true },
    wears: textareaStyles.fixed,
  },
];

const within: readonly Look[] = ([
  [
    'AngleSlider',
    'angle-slider',
    angleSliderStyles.turnedRtl,
  ],
  [
    'AngleSlider',
    'angle-slider__rail',
    angleSliderStyles.railRtl,
  ],
  [
    'Slider',
    'slider',
    sliderStyles.placeRtl,
  ],
  [
    'Switch',
    'switch',
    switchStyles.trackRtl,
  ],
] as const)
  .map(([
    component,
    name,
    style,
  ]) => {
    const look: Look = {
      component,
      look: 'the turn of a page read from the right',
      part: name,
      within: { dir: 'rtl' },
      wears: style,
    };

    return look;
  });

const flat: readonly Look[] = ([
  [
    'Switch',
    'switch__rail',
    switchStyles.railFlat,
  ],
  [
    'Switch',
    'switch__copy',
    switchStyles.railFlat,
  ],
  [
    'SegmentedControl',
    'segmented__thumb',
    track.markerFlat,
  ],
] as const)
  .map(([
    component,
    name,
    style,
  ]) => {
    const look: Look = {
      component,
      look: 'a flat surface in the flat tier',
      part: name,
      within: { tier: 'flat' },
      wears: style,
    };

    return look;
  });

const chosen: readonly Chosen[] = [
  {
    component: 'PasswordInput',
    look: 'one eye at a time',
    part: 'password-input__eye',
    wears: passwordInputStyles.eyeAway,
    expected: [false, true],
  },
  {
    component: 'SegmentedControl',
    look: 'the selected option',
    part: 'segmented__option',
    wears: track.itemSelected,
    expected: [true, false],
  },
  {
    component: 'SegmentedControl',
    look: 'the selected option of one that does not move',
    part: 'segmented__option',
    props: { animated: false },
    wears: track.itemStill,
    expected: [true, false],
  },
  {
    component: 'SegmentedControl',
    look: 'the selected option of a flat one that does not move',
    part: 'segmented__option',
    props: { animated: false },
    within: { tier: 'flat' },
    wears: track.itemStillFlat,
    expected: [true, false],
  },
  {
    component: 'ToggleGroup',
    look: 'the pressed item',
    part: 'toggle-group__item',
    wears: track.itemSelected,
    expected: [true, false],
  },
  {
    component: 'ToggleGroup',
    look: 'the filled item',
    part: 'toggle-group__item',
    wears: track.itemStill,
    expected: [true, false],
  },
  {
    component: 'ToggleGroup',
    look: 'the filled item of a flat one',
    part: 'toggle-group__item',
    within: { tier: 'flat' },
    wears: track.itemStillFlat,
    expected: [true, false],
  },
  {
    component: 'ToggleGroup',
    look: 'no flat item outside the flat tier',
    part: 'toggle-group__item',
    wears: track.itemStillFlat,
    expected: [false, false],
  },
  {
    component: 'SegmentedControl',
    look: 'no flat option outside the flat tier',
    part: 'segmented__option',
    props: { animated: false },
    wears: track.itemStillFlat,
    expected: [false, false],
  },
  {
    component: 'RatingGroup',
    look: 'the stars up to the rating',
    part: 'rating-group__fill',
    wears: ratingGroupStyles.fillOn,
    expected: [
      true,
      true,
      false,
      false,
      false,
    ],
  },
  {
    component: 'RatingGroup',
    look: 'no half star where halves are not allowed',
    part: 'rating-group__fill',
    wears: ratingGroupStyles.fillHalf,
    expected: [
      false,
      false,
      false,
      false,
      false,
    ],
  },
  {
    component: 'RatingGroup',
    look: 'the stars past the rating where halves are allowed',
    part: 'rating-group__fill',
    props: { allowHalf: true },
    wears: ratingGroupStyles.fillHalf,
    expected: [
      false,
      false,
      true,
      true,
      true,
    ],
  },
];

describe('The looks of a control', () => {
  it.each([
    ...hidden,
    ...disabled,
    ...readOnly,
    ...invalid,
    ...own,
    ...within,
    ...flat,
  ])('gives $component $look ($part) when asked, and only then', (row) => {
    draw(row.component, row.when, row.within);

    const asked = new Set(wornBy(row.part, row.wears));

    expect(asked).toEqual(new Set([true]));

    cleanup();
    draw(row.component, row.otherwise);

    const unasked = new Set(wornBy(row.part, row.wears));

    expect(unasked).toEqual(new Set([false]));
  });

  it.each(chosen)('gives $component $look', (row) => {
    draw(row.component, row.props, row.within);

    const worn = wornBy(row.part, row.wears);

    expect(worn).toEqual(row.expected);
  });
});
