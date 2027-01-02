import { Accordion } from '@components/data-display/accordion/Accordion.tsx';
import { Avatar } from '@components/data-display/avatar/Avatar.tsx';
import { Disclosure } from '@components/data-display/disclosure/Disclosure.tsx';
import { EmptyState } from '@components/data-display/empty-state/EmptyState.tsx';
import { OutputBlock } from '@components/data-display/output-block/OutputBlock.tsx';
import { Status } from '@components/data-display/status/Status.tsx';
import { ProgressLinear } from '@components/feedback/progress-linear/ProgressLinear.tsx';
import { Skeleton } from '@components/feedback/skeleton/Skeleton.tsx';
import { ToastProvider } from '@components/feedback/toast/ToastProvider.tsx';
import { Button } from '@components/general/button/Button.tsx';
import { ButtonGroup } from '@components/general/button-group/ButtonGroup.tsx';
import { Clipboard } from '@components/general/clipboard/Clipboard.tsx';
import { IconButton } from '@components/general/icon-button/IconButton.tsx';
import { LinkOverlay } from '@components/general/link-overlay/LinkOverlay.tsx';
import { Autocomplete } from '@components/inputs/autocomplete/Autocomplete.tsx';
import { Calendar } from '@components/inputs/calendar/Calendar.tsx';
import { Checkbox } from '@components/inputs/checkbox/Checkbox.tsx';
import { ColorPicker } from '@components/inputs/color-picker/ColorPicker.tsx';
import { DateInput } from '@components/inputs/date-input/DateInput.tsx';
import { Editable } from '@components/inputs/editable/Editable.tsx';
import { Field } from '@components/inputs/field/Field.tsx';
import { FileUpload } from '@components/inputs/file-upload/FileUpload.tsx';
import { ImageCropper } from '@components/inputs/image-cropper/ImageCropper.tsx';
import { Input } from '@components/inputs/input/Input.tsx';
import { InputGroup } from '@components/inputs/input-group/InputGroup.tsx';
import { Listbox } from '@components/inputs/listbox/Listbox.tsx';
import { NumberInput } from '@components/inputs/number-input/NumberInput.tsx';
import { PasswordInput } from '@components/inputs/password-input/PasswordInput.tsx';
import { PinInput } from '@components/inputs/pin-input/PinInput.tsx';
import { RadioGroup } from '@components/inputs/radio-group/RadioGroup.tsx';
import { RatingGroup } from '@components/inputs/rating-group/RatingGroup.tsx';
import { Select } from '@components/inputs/select/Select.tsx';
import { Slider } from '@components/inputs/slider/Slider.tsx';
import { Switch } from '@components/inputs/switch/Switch.tsx';
import { TagsInput } from '@components/inputs/tags-input/TagsInput.tsx';
import { Textarea } from '@components/inputs/textarea/Textarea.tsx';
import { TimePicker } from '@components/inputs/time-picker/TimePicker.tsx';
import { ToggleGroup } from '@components/inputs/toggle-group/ToggleGroup.tsx';
import { Eyebrow } from '@components/layout/eyebrow/Eyebrow.tsx';
import { PaneDivider } from '@components/layout/pane-divider/PaneDivider.tsx';
import { SectionHeader } from '@components/layout/section-header/SectionHeader.tsx';
import { Stack } from '@components/layout/stack/Stack.tsx';
import { BottomNavigation } from '@components/navigation/bottom-navigation/BottomNavigation.tsx';
import { Breadcrumb } from '@components/navigation/breadcrumb/Breadcrumb.tsx';
import { Menu } from '@components/navigation/menu/Menu.tsx';
import { NavigationMenu } from '@components/navigation/navigation-menu/NavigationMenu.tsx';
import { Pagination } from '@components/navigation/pagination/Pagination.tsx';
import { TableOfContents } from '@components/navigation/table-of-contents/TableOfContents.tsx';
import { Dialog } from '@components/overlays/dialog/Dialog.tsx';
import { Drawer } from '@components/overlays/drawer/Drawer.tsx';
import { Popover } from '@components/overlays/popover/Popover.tsx';
import { Tooltip } from '@components/overlays/tooltip/Tooltip.tsx';
import { CalendarDate, type DateValue } from '@internationalized/date';
import {
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import {
  type FC,
  type ReactElement,
  useState,
} from 'react';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

type Props = Readonly<Record<string, boolean | string>>;

interface Default {
  readonly component: string;
  readonly prop: string;
  readonly usual: boolean | string;
  readonly other?: string;
  readonly drawn: (props: Props) => ReactElement;
  readonly does?: (() => Promise<void>)
    | undefined;
}

type Texts = Readonly<Record<string, readonly [usual: string, other: string]>>;

const said = vi.fn();
const ignore = vi.fn();
const options = [
  { value: 'one', label: 'One' },
  { value: 'two', label: 'Two' },
  { value: 'three', label: 'Three' },
];
const one = ['one'];
const none: string[] = [];
const files: File[] = [];

const nextFrame = (): Promise<unknown> => {
  return new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });
};

const settle = async (): Promise<void> => {
  await nextFrame();
  await nextFrame();
  await nextFrame();
};

const keys = (pressed: string) => {
  return async (): Promise<void> => {
    await userEvent.keyboard(pressed);
    await settle();
  };
};

const tabThen = (pressed: string) => {
  return async (): Promise<void> => {
    await userEvent.tab();
    await userEvent.keyboard(pressed);
    await settle();
  };
};

const clickRole = (role: string, name?: string) => {
  return async (): Promise<void> => {
    const target = name === undefined ? screen.getByRole(role) : screen.getByRole(role, { name });

    await userEvent.click(target);
    await settle();
  };
};

const pick = (props: Props): ReactElement => {
  return (
    <Autocomplete
      options={options}
      value={null}
      onValueChange={said}
      label="City"
      {...props}
    />
  );
};

const list = (props: Props): ReactElement => {
  return (
    <Listbox
      options={options}
      value={one}
      onValueChange={said}
      onHighlightChange={said}
      label="City"
      {...props}
    />
  );
};

const choose = (props: Props): ReactElement => {
  return (
    <Select
      options={options}
      value={null}
      onValueChange={said}
      onOpenChange={said}
      label="City"
      {...props}
    />
  );
};

const group = (props: Props): ReactElement => {
  return (
    <ToggleGroup
      items={options}
      value={one}
      onValueChange={said}
      label="City"
      {...props}
    />
  );
};

const number = (props: Props): ReactElement => {
  return (
    <NumberInput
      value="1"
      onValueChange={said}
      label="Count"
      {...props}
    />
  );
};

const area = (props: Props): ReactElement => {
  return (
    <Textarea
      value=""
      onValueChange={ignore}
      label="Notes"
      {...props}
    />
  );
};

const dialog = (props: Props): ReactElement => {
  return (
    <>
      <button type="button">Before</button>
      <Dialog
        open
        title="Title"
        onClose={said}
        {...props}
      >
        Body
      </Dialog>
    </>
  );
};

const drawer = (props: Props): ReactElement => {
  return (
    <>
      <button type="button">Before</button>
      <Drawer
        open
        title="Title"
        onClose={said}
        {...props}
      >
        Body
      </Drawer>
    </>
  );
};

const popover = (props: Props): ReactElement => {
  return (
    <div>
      <Popover
        title="More"
        trigger="Open"
        onOpenChange={said}
        {...props}
      >
        <button type="button">Inside</button>
      </Popover>
      <p>Outside</p>
      <button type="button">After</button>
    </div>
  );
};

const openPopover = clickRole('button', 'Open');

const Opener: FC<Props> = (props) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
      >
        Open
      </button>
      <Drawer
        open={open}
        title="Title"
        onClose={() => {
          setOpen(false);
        }}
        {...props}
      >
        Body
      </Drawer>
    </>
  );
};

const defaults: readonly Default[] = [
  {
    component: 'LinkOverlay',
    prop: 'external',
    usual: false,
    drawn: (props) => {
      return <LinkOverlay href="/one" {...props}>One</LinkOverlay>;
    },
  },
  {
    component: 'Field',
    prop: 'hideLabel',
    usual: false,
    drawn: (props) => {
      return (
        <Field label="Name" {...props}>
          {(control) => {
            return <input {...control} />;
          }}
        </Field>
      );
    },
  },
  {
    component: 'Input',
    prop: 'hideLabel',
    usual: false,
    drawn: (props) => {
      return (
        <Input
          value=""
          onValueChange={ignore}
          label="Name"
          {...props}
        />
      );
    },
  },
  {
    component: 'Textarea',
    prop: 'hideLabel',
    usual: false,
    drawn: area,
  },
  {
    component: 'Textarea',
    prop: 'resizable',
    usual: true,
    drawn: area,
  },
  {
    component: 'DateInput',
    prop: 'required',
    usual: false,
    drawn: (props) => {
      return (
        <DateInput
          value={null}
          onValueChange={ignore}
          label="Date"
          {...props}
        />
      );
    },
  },
  {
    component: 'FileUpload',
    prop: 'required',
    usual: false,
    drawn: (props) => {
      return (
        <FileUpload
          value={files}
          onValueChange={ignore}
          label="Files"
          {...props}
        />
      );
    },
  },
  {
    component: 'RatingGroup',
    prop: 'required',
    usual: false,
    drawn: (props) => {
      return (
        <RatingGroup
          value={1}
          onValueChange={ignore}
          label="Rating"
          name="rating"
          {...props}
        />
      );
    },
  },
  {
    component: 'PinInput',
    prop: 'otp',
    usual: false,
    drawn: (props) => {
      return (
        <PinInput
          value={none}
          count={2}
          onValueChange={ignore}
          label="Code"
          {...props}
        />
      );
    },
  },
  {
    component: 'NumberInput',
    prop: 'focusInputOnChange',
    usual: true,
    drawn: number,
    does: async () => {
      const [step] = screen.getAllByRole('button', { hidden: true });

      if (step !== undefined) {
        await userEvent.click(step);
      }

      await settle();
    },
  },
  {
    component: 'NumberInput',
    prop: 'spinOnPress',
    usual: true,
    drawn: number,
    does: async () => {
      const [step] = screen.getAllByRole('button', { hidden: true });

      if (step !== undefined) {
        fireEvent.pointerDown(step);
      }

      await new Promise((resolve) => {
        setTimeout(resolve, 400);
      });
    },
  },
  {
    component: 'Autocomplete',
    prop: 'allowCustom',
    usual: false,
    drawn: pick,
    does: tabThen('x'),
  },
  {
    component: 'Autocomplete',
    prop: 'closeOnSelect',
    usual: true,
    drawn: pick,
    does: tabThen('o{ArrowDown}{Enter}'),
  },
  {
    component: 'Autocomplete',
    prop: 'loopFocus',
    usual: true,
    drawn: pick,
    does: tabThen('{ArrowDown}{ArrowUp}{ArrowUp}'),
  },
  {
    component: 'Autocomplete',
    prop: 'openOnClick',
    usual: false,
    drawn: pick,
    does: clickRole('combobox'),
  },
  {
    component: 'Autocomplete',
    prop: 'openOnChange',
    usual: true,
    drawn: pick,
    does: tabThen('o'),
  },
  {
    component: 'Autocomplete',
    prop: 'openOnKeyPress',
    usual: true,
    drawn: pick,
    does: tabThen('{ArrowDown}'),
  },
  {
    component: 'Listbox',
    prop: 'deselectable',
    usual: false,
    drawn: list,
    does: clickRole('option', 'One'),
  },
  {
    component: 'Listbox',
    prop: 'disallowSelectAll',
    usual: false,
    drawn: (props) => {
      return (
        <Listbox
          options={options}
          value={one}
          onValueChange={said}
          label="City"
          selectionMode="multiple"
          {...props}
        />
      );
    },
    does: tabThen('{Control>}a{/Control}'),
  },
  {
    component: 'Listbox',
    prop: 'loopFocus',
    usual: false,
    drawn: list,
    does: tabThen('{End}{ArrowDown}'),
  },
  {
    component: 'Listbox',
    prop: 'typeahead',
    usual: true,
    drawn: list,
    does: tabThen('t'),
  },
  {
    component: 'Listbox',
    prop: 'selectOnHighlight',
    usual: false,
    drawn: list,
    does: tabThen('{End}'),
  },
  {
    component: 'Select',
    prop: 'closeOnSelect',
    usual: true,
    drawn: choose,
    does: tabThen('{ArrowDown}{Enter}'),
  },
  {
    component: 'Select',
    prop: 'loopFocus',
    usual: false,
    drawn: choose,
    does: tabThen('{Enter}{End}{ArrowDown}'),
  },
  {
    component: 'ToggleGroup',
    prop: 'deselectable',
    usual: true,
    drawn: group,
    does: clickRole('radio', 'One'),
  },
  {
    component: 'ToggleGroup',
    prop: 'loopFocus',
    usual: true,
    drawn: group,
    does: tabThen('{ArrowLeft}'),
  },
  {
    component: 'Dialog',
    prop: 'trapFocus',
    usual: true,
    drawn: dialog,
    does: keys('{Tab}{Tab}'),
  },
  {
    component: 'Dialog',
    prop: 'preventScroll',
    usual: true,
    drawn: dialog,
    does: settle,
  },
  {
    component: 'Drawer',
    prop: 'trapFocus',
    usual: true,
    drawn: drawer,
    does: keys('{Tab}{Tab}'),
  },
  {
    component: 'Drawer',
    prop: 'preventScroll',
    usual: true,
    drawn: drawer,
    does: settle,
  },
  {
    component: 'Drawer',
    prop: 'restoreFocus',
    usual: true,
    drawn: (props) => {
      return <Opener {...props} />;
    },
    does: async () => {
      await openPopover();
      await keys('{Escape}')();
    },
  },
  {
    component: 'Popover',
    prop: 'modal',
    usual: false,
    drawn: popover,
    does: openPopover,
  },
  {
    component: 'Popover',
    prop: 'autoFocus',
    usual: true,
    drawn: popover,
    does: openPopover,
  },
  {
    component: 'Popover',
    prop: 'restoreFocus',
    usual: true,
    drawn: popover,
    does: async () => {
      await openPopover();
      await keys('{Escape}')();
    },
  },
  {
    component: 'Popover',
    prop: 'closeOnInteractOutside',
    usual: true,
    drawn: popover,
    does: async () => {
      await openPopover();
      await userEvent.click(screen.getByText('Outside'));
      await settle();
    },
  },
  {
    component: 'Popover',
    prop: 'portalled',
    usual: true,
    drawn: popover,
    does: async () => {
      await openPopover();
      await keys('{Tab}{Tab}{Tab}')();
    },
  },
];

const MARCH = new CalendarDate(2026, 3, 1);
const noOptions: never[] = [];
const noDays: DateValue[] = [];

const textsOf = (
  component: string,
  drawn: Default['drawn'],
  texts: Texts,
  does?: Default['does'],
): Default[] => {
  return Object.entries(texts)
    .map(([prop, [usual, other]]) => {
      const row: Default = {
        component,
        prop,
        usual,
        other,
        drawn,
        does,
      };

      return row;
    });
};

const SIZE: Texts = { size: ['md', 'sm'] };
const TONE: Texts = { tone: ['neutral', 'warn'] };
const LINE: Texts = { orientation: ['vertical', 'horizontal'] };

const rows = [
  {
    value: 'one',
    summary: 'One',
    content: 'First',
  },
];
const panes = [
  {
    id: 'one',
    content: 'One',
  },
  {
    id: 'two',
    content: 'Two',
  },
];
const places = [
  {
    label: 'One',
    href: '/one',
    icon: '1',
  },
  {
    label: 'Two',
    href: '/two',
    icon: '2',
  },
];
const links = [
  {
    value: 'one',
    label: 'One',
    href: '/one',
  },
];
const headings = [
  {
    value: 'one',
    label: 'One',
    depth: 2,
  },
];

const CROPPING = 'Arrow keys move the crop. Alt with an arrow key resizes it. Plus and minus zoom.';

const openEditable = async (): Promise<void> => {
  await userEvent.click(screen.getByText('One'));
  await settle();
};

const openMenu = clickRole('button');
const openOptions = clickRole('combobox');
const typeNoMatch = tabThen('zzz');
const pickSecond = tabThen('{ArrowDown}{Enter}');
const chooseTime = clickRole('button', 'Choose a time');
const reach = tabThen('{Shift}');

const texts: readonly Default[] = [
  ...textsOf('Accordion', (props) => {
    return (
      <Accordion
        items={rows}
        value={one}
        onValueChange={said}
        {...props}
      />
    );
  }, LINE),
  ...textsOf('Avatar', (props) => {
    return <Avatar name="Ada" {...props} />;
  }, SIZE),
  ...textsOf('Disclosure', (props) => {
    return <Disclosure summary="More" {...props}>Body</Disclosure>;
  }, SIZE),
  ...textsOf('EmptyState', (props) => {
    return <EmptyState title="Nothing" {...props} />;
  }, TONE),
  ...textsOf('OutputBlock', (props) => {
    return (
      <OutputBlock
        label="Log"
        text="one"
        {...props}
      />
    );
  }, { maxHeight: ['20rem', '10rem'] }, async () => {
    await userEvent.click(screen.getAllByRole('button')[0] ?? document.body);
  }),
  ...textsOf('Status', (props) => {
    return <Status {...props}>Ready</Status>;
  }, TONE),
  ...textsOf('ProgressLinear', (props) => {
    return (
      <ProgressLinear
        label="Load"
        value={40}
        {...props}
      />
    );
  }, { orientation: ['horizontal', 'vertical'] }),
  ...textsOf('Skeleton', (props) => {
    return <Skeleton {...props} />;
  }, {
    width: ['100%', '50%'],
    height: ['9px', '20px'],
  }),
  ...textsOf('ToastProvider', (props) => {
    return <ToastProvider {...props}>Page</ToastProvider>;
  }, { position: ['top-end', 'bottom-start'] }),
  ...textsOf('ButtonGroup', (props) => {
    return <ButtonGroup label="Steps" {...props}>One</ButtonGroup>;
  }, { gap: ['xs', 'sm'] }),
  ...textsOf('Button', (props) => {
    return <Button {...props}>Save</Button>;
  }, {
    variant: ['subtle', 'primary'],
    size: ['md', 'sm'],
    intent: ['default', 'destructive'],
  }),
  ...textsOf('Clipboard', (props) => {
    return <Clipboard value="one" {...props} />;
  }, {
    variant: ['ghost', 'subtle'],
    size: ['sm', 'md'],
  }),
  ...textsOf('IconButton', (props) => {
    return <IconButton label="Save" {...props}>+</IconButton>;
  }, {
    variant: ['ghost', 'subtle'],
    size: ['md', 'sm'],
    intent: ['default', 'destructive'],
    placement: ['top', 'bottom'],
  }, reach),
  ...textsOf('Autocomplete', pick, {
    size: ['md', 'sm'],
    toggleLabel: ['Show options', 'Show'],
    inputBehavior: ['none', 'autohighlight'],
  }, typeNoMatch),
  ...textsOf('Autocomplete', (props) => {
    return (
      <Autocomplete
        options={noOptions}
        value={null}
        onValueChange={said}
        label="City"
        {...props}
      />
    );
  }, { emptyLabel: ['No matches', 'None'] }, openOptions),
  ...textsOf('Autocomplete', (props) => {
    return pick({
      ...props,
      loading: true,
    });
  }, { loadingLabel: ['Searching', 'Wait'] }, typeNoMatch),
  ...textsOf('Calendar', (props) => {
    return (
      <Calendar
        value={noDays}
        defaultFocusedValue={MARCH}
        onValueChange={said}
        label="Day"
        {...props}
      />
    );
  }, { selectionMode: ['single', 'range'] }, async () => {
    await userEvent.click(screen.getByText('12'));
  }),
  ...textsOf('Checkbox', (props) => {
    return (
      <Checkbox
        checked
        onCheckedChange={said}
        label="Agree"
        name="agree"
        {...props}
      />
    );
  }, {
    size: ['md', 'sm'],
    value: ['on', 'yes'],
  }),
  ...textsOf('Switch', (props) => {
    return (
      <Switch
        checked
        onCheckedChange={said}
        label="Agree"
        name="agree"
        {...props}
      />
    );
  }, { value: ['on', 'yes'] }),
  ...textsOf('ColorPicker', (props) => {
    return (
      <ColorPicker
        value="#ff0000"
        onValueChange={said}
        label="Ink"
        {...props}
      />
    );
  }, SIZE),
  ...textsOf('DateInput', (props) => {
    return (
      <DateInput
        value={null}
        onValueChange={ignore}
        label="Date"
        {...props}
      />
    );
  }, SIZE),
  ...textsOf('Editable', (props) => {
    return (
      <Editable
        value="One"
        onValueChange={said}
        label="Name"
        {...props}
      />
    );
  }, { editLabel: ['Edit Name', 'Change'] }),
  ...textsOf('Editable', (props) => {
    return (
      <Editable
        value="One"
        onValueChange={said}
        label="Name"
        {...props}
      />
    );
  }, {
    submitLabel: ['Save', 'Keep'],
    cancelLabel: ['Cancel', 'Leave'],
  }, openEditable),
  ...textsOf('ImageCropper', (props) => {
    return (
      <ImageCropper
        src="/one.png"
        label="Photo"
        {...props}
      />
    );
  }, {
    cropInstructions: [CROPPING, 'Use the arrows.'],
    zoomLabel: ['Zoom', 'Scale'],
  }),
  ...textsOf('InputGroup', (props) => {
    return (
      <InputGroup
        label="Price"
        before="$"
        {...props}
      >
        One
      </InputGroup>
    );
  }, SIZE),
  ...textsOf('Input', (props) => {
    return (
      <Input
        value=""
        onValueChange={ignore}
        label="Name"
        {...props}
      />
    );
  }, SIZE),
  ...textsOf('Textarea', area, SIZE),
  ...textsOf('Listbox', list, {
    selectionMode: ['single', 'multiple'],
    orientation: ['vertical', 'horizontal'],
    maxHeight: ['17rem', '10rem'],
  }, pickSecond),
  ...textsOf('NumberInput', number, {
    size: ['md', 'sm'],
    inputMode: ['decimal', 'numeric'],
    pattern: ['-?[0-9]*(.[0-9]+)?', '[0-9]*'],
    incrementLabel: ['Increase', 'More'],
    decrementLabel: ['Decrease', 'Less'],
  }),
  ...textsOf('PasswordInput', (props) => {
    return (
      <PasswordInput
        value=""
        onValueChange={ignore}
        label="Secret"
        {...props}
      />
    );
  }, {
    size: ['md', 'sm'],
    autoComplete: ['current-password', 'new-password'],
  }),
  ...textsOf('PinInput', (props) => {
    return (
      <PinInput
        value={none}
        onValueChange={said}
        count={2}
        label="Code"
        {...props}
      />
    );
  }, { placeholder: ['○', '-'] }),
  ...textsOf('RadioGroup', (props) => {
    return (
      <RadioGroup
        options={options}
        value="one"
        onValueChange={said}
        label="City"
        {...props}
      />
    );
  }, LINE),
  ...textsOf('Select', choose, { placeholder: ['Choose', 'Pick'] }),
  ...textsOf('Slider', (props) => {
    return (
      <Slider
        value={40}
        onValueChange={said}
        label="Volume"
        {...props}
      />
    );
  }, {
    origin: ['start', 'center'],
    thumbAlignment: ['contain', 'center'],
  }),
  ...textsOf('TagsInput', (props) => {
    return (
      <TagsInput
        value={one}
        onValueChange={said}
        label="Tags"
        {...props}
      />
    );
  }, SIZE),
  ...textsOf('TimePicker', (props) => {
    return (
      <TimePicker
        value="10:00"
        onValueChange={said}
        label="Time"
        modal
        {...props}
      />
    );
  }, { cancelLabel: ['Cancel', 'Leave'] }, chooseTime),
  ...textsOf('Eyebrow', (props) => {
    return <Eyebrow {...props}>Part</Eyebrow>;
  }, {
    size: ['body', 'figure'],
    tone: ['neutral', 'warn'],
  }),
  ...textsOf('PaneDivider', (props) => {
    return (
      <PaneDivider
        panes={panes}
        label="Panes"
        {...props}
      />
    );
  }, { orientation: ['horizontal', 'vertical'] }),
  ...textsOf('SectionHeader', (props) => {
    return <SectionHeader label="Part" {...props} />;
  }, { casing: ['plain', 'eyebrow'] }),
  ...textsOf('Stack', (props) => {
    return <Stack {...props}>One</Stack>;
  }, {
    direction: ['column', 'row'],
    gap: ['md', 'lg'],
  }),
  ...textsOf('BottomNavigation', (props) => {
    return <BottomNavigation items={places} {...props} />;
  }, { label: ['Main', 'Foot'] }),
  ...textsOf('Breadcrumb', (props) => {
    return <Breadcrumb items={places} {...props} />;
  }, { label: ['Breadcrumb', 'Path'] }),
  ...textsOf('Menu', (props) => {
    return (
      <Menu
        trigger="More"
        label="More"
        items={options}
        onSelect={said}
        {...props}
      />
    );
  }, {
    size: ['md', 'sm'],
    variant: ['subtle', 'ghost'],
  }, openMenu),
  ...textsOf('NavigationMenu', (props) => {
    return <NavigationMenu items={links} {...props} />;
  }, { label: ['Main', 'Top'] }),
  ...textsOf('Pagination', (props) => {
    return (
      <Pagination
        page={2}
        count={100}
        pageSize={10}
        onPageChange={said}
        onPageSizeChange={said}
        label="Pages"
        {...props}
      />
    );
  }, {
    sizeLabel: ['Rows per page', 'Rows'],
    previousLabel: ['Previous page', 'Back'],
    nextLabel: ['Next page', 'On'],
  }),
  ...textsOf('TableOfContents', (props) => {
    return <TableOfContents items={headings} {...props} />;
  }, { label: ['On this page', 'Here'] }),
  ...textsOf('Dialog', dialog, {
    size: ['md', 'lg'],
    variant: ['dialog', 'tall'],
  }),
  ...textsOf('Drawer', drawer, {
    size: ['md', 'lg'],
    closeLabel: ['Close', 'Leave'],
  }),
  ...textsOf('Popover', popover, {
    size: ['md', 'sm'],
    variant: ['subtle', 'ghost'],
    closeLabel: ['Close', 'Leave'],
  }),
  ...textsOf('Tooltip', (props) => {
    return (
      <Tooltip
        content="More"
        trigger="Name"
        {...props}
      />
    );
  }, {
    size: ['md', 'sm'],
    variant: ['ghost', 'subtle'],
  }),
];

// Ids count up from one drawing to the next.
const plain = (html: string): string => {
  return html.replaceAll(/_r_\w+_/g, 'id');
};

const outcome = async ({ drawn, does }: Default, props: Props): Promise<object> => {
  said.mockClear();
  render(drawn(props));
  await does?.();

  const seen = {
    page: plain(document.body.outerHTML),
    focused: plain(document.activeElement?.outerHTML ?? ''),
    said: [...said.mock.calls],
  };

  cleanup();
  await settle();

  return seen;
};

describe('What a component does unless told otherwise', () => {
  beforeEach(() => {
    document.body.removeAttribute('style');
  });

  it.each([...defaults, ...texts])('gives $component $prop as $usual', async (row) => {
    const {
      prop,
      usual,
    } = row;
    const other = row.other ?? !usual;
    const untold = await outcome(row, {});
    const told = await outcome(row, { [prop]: usual });
    const toldOtherwise = await outcome(row, { [prop]: other });

    expect(untold).toEqual(told);
    expect(untold).not.toEqual(toldOtherwise);
  });
});
