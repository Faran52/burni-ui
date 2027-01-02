import { LinkOverlay } from '@components/general/link-overlay/LinkOverlay.tsx';
import { Autocomplete } from '@components/inputs/autocomplete/Autocomplete.tsx';
import { DateInput } from '@components/inputs/date-input/DateInput.tsx';
import { Field } from '@components/inputs/field/Field.tsx';
import { FileUpload } from '@components/inputs/file-upload/FileUpload.tsx';
import { Input } from '@components/inputs/input/Input.tsx';
import { Listbox } from '@components/inputs/listbox/Listbox.tsx';
import { NumberInput } from '@components/inputs/number-input/NumberInput.tsx';
import { PinInput } from '@components/inputs/pin-input/PinInput.tsx';
import { RatingGroup } from '@components/inputs/rating-group/RatingGroup.tsx';
import { Select } from '@components/inputs/select/Select.tsx';
import { Textarea } from '@components/inputs/textarea/Textarea.tsx';
import { ToggleGroup } from '@components/inputs/toggle-group/ToggleGroup.tsx';
import { Dialog } from '@components/overlays/dialog/Dialog.tsx';
import { Drawer } from '@components/overlays/drawer/Drawer.tsx';
import { Popover } from '@components/overlays/popover/Popover.tsx';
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

type Props = Readonly<Record<string, boolean>>;

interface Default {
  readonly component: string;
  readonly prop: string;
  readonly usual: boolean;
  readonly drawn: (props: Props) => ReactElement;
  readonly does?: () => Promise<void>;
}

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

  it.each(defaults)('gives $component $prop as $usual', async (row) => {
    const { prop, usual } = row;
    const untold = await outcome(row, {});
    const told = await outcome(row, { [prop]: usual });
    const toldOtherwise = await outcome(row, { [prop]: !usual });

    expect(untold).toEqual(told);
    expect(untold).not.toEqual(toldOtherwise);
  });
});
