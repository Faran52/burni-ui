import { Accordion } from '@components/data-display/accordion/Accordion.tsx';
import { proseElements } from '@components/data-display/prose/Prose.tsx';
import { Autocomplete } from '@components/inputs/autocomplete/Autocomplete.tsx';
import { ColorPicker } from '@components/inputs/color-picker/ColorPicker.tsx';
import { DateInput } from '@components/inputs/date-input/DateInput.tsx';
import { FileUpload } from '@components/inputs/file-upload/FileUpload.tsx';
import { ImageCropper } from '@components/inputs/image-cropper/ImageCropper.tsx';
import { Input } from '@components/inputs/input/Input.tsx';
import { RadioGroup } from '@components/inputs/radio-group/RadioGroup.tsx';
import { RatingGroup } from '@components/inputs/rating-group/RatingGroup.tsx';
import { Select } from '@components/inputs/select/Select.tsx';
import { Slider } from '@components/inputs/slider/Slider.tsx';
import { TagsInput } from '@components/inputs/tags-input/TagsInput.tsx';
import { ToggleGroup } from '@components/inputs/toggle-group/ToggleGroup.tsx';
import { Material } from '@components/layout/material/Material.tsx';
import { PaneDivider } from '@components/layout/pane-divider/PaneDivider.tsx';
import { NavigationMenu } from '@components/navigation/navigation-menu/NavigationMenu.tsx';
import { Drawer } from '@components/overlays/drawer/Drawer.tsx';
import {
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import type { FC, ReactElement } from 'react';

interface Loop {
  self?: unknown;
}

interface Kept {
  readonly component: string;
  readonly at: string;
  readonly without: readonly string[];
  readonly drawn: ReactElement;
}

interface Refused {
  readonly component: string;
  readonly extra: object;
  readonly draw: (extra: object) => ReactElement;
}

const ignore = vi.fn();
const options = [{ value: 'one', label: 'One' }, { value: 'two', label: 'Two' }];
const entries = [{
  value: 'docs',
  label: 'Docs',
  links: [{
    value: 'api',
    label: 'API',
    href: '/api',
  }],
}];
const folds = [{
  value: 'one',
  summary: 'One',
  content: 'First',
}];
const none: string[] = [];
const one = ['one'];
const { p: Paragraph } = proseElements;

const date = (
  <DateInput
    value={null}
    onValueChange={ignore}
    label="Start"
    name="start"
  />
);
const cropper = (<ImageCropper src="/photo.png" label="Photo" />);

const kept: readonly Kept[] = [
  {
    component: 'Accordion',
    at: '.burni-accordion__panel',
    without: ['hidden'],
    drawn: (
      <Accordion
        items={folds}
      />
    ),
  },
  {
    component: 'Prose',
    at: 'p',
    without: ['node'],
    drawn: (<Paragraph node="p">Text</Paragraph>),
  },
  {
    component: 'ColorPicker',
    at: '.burni-color-picker__trigger',
    without: ['aria-label'],
    drawn: (
      <ColorPicker
        value="#ff0000"
        onValueChange={ignore}
        label="Paint"
      />
    ),
  },
  {
    component: 'ColorPicker',
    at: '[data-part="area-thumb"]',
    without: ['aria-roledescription'],
    drawn: (
      <ColorPicker
        value="#ff0000"
        onValueChange={ignore}
        label="Paint"
      />
    ),
  },
  {
    component: 'DateInput',
    at: '.burni-date-input-field',
    without: ['dir'],
    drawn: date,
  },
  {
    component: 'DateInput',
    at: '[data-part="label"]',
    without: ['dir'],
    drawn: date,
  },
  {
    component: 'DateInput',
    at: '[data-part="control"]',
    without: ['dir'],
    drawn: date,
  },
  {
    component: 'DateInput',
    at: '.burni-date-input__input',
    without: ['style'],
    drawn: date,
  },
  {
    component: 'FileUpload',
    at: '.burni-file-upload__zone',
    without: [
      'role',
      'tabindex',
      'aria-label',
      'aria-disabled',
    ],
    drawn: (
      <FileUpload
        value={[]}
        onValueChange={ignore}
        label="Files"
        disabled
      />
    ),
  },
  {
    component: 'FileUpload',
    at: '.burni-file-upload__zone',
    without: ['tabindex'],
    drawn: (
      <FileUpload
        value={[]}
        onValueChange={ignore}
        label="Files"
      />
    ),
  },
  {
    component: 'ImageCropper',
    at: '.burni-image-cropper',
    without: [
      'aria-live',
      'aria-description',
      'aria-roledescription',
    ],
    drawn: cropper,
  },
  {
    component: 'ImageCropper',
    at: '.burni-image-cropper__crop',
    without: ['aria-roledescription'],
    drawn: cropper,
  },
  {
    component: 'RatingGroup',
    at: '.burni-rating-group__input',
    without: ['hidden'],
    drawn: (
      <RatingGroup
        value={2}
        onValueChange={ignore}
        label="Stars"
      />
    ),
  },
  {
    component: 'TagsInput',
    at: '.burni-tags-input__input',
    without: ['hidden'],
    drawn: (
      <TagsInput
        value={one}
        onValueChange={ignore}
        label="Tags"
      />
    ),
  },
  {
    component: 'ToggleGroup',
    at: '.burni-toggle-group',
    without: ['tabindex'],
    drawn: (
      <ToggleGroup
        items={options}
        value={none}
        onValueChange={ignore}
        label="Marks"
        disabled
      />
    ),
  },
  {
    component: 'NavigationMenu',
    at: '[data-trigger-proxy]',
    without: ['aria-hidden'],
    drawn: (
      <NavigationMenu
        items={entries}
        label="Main"
        defaultValue="docs"
      />
    ),
  },
];

const list = {
  options,
  value: null,
  onValueChange: ignore,
  label: 'Pick',
};
const range = {
  value: 5,
  onValueChange: ignore,
  label: 'Size',
};
const sheet = {
  open: true,
  onClose: ignore,
  title: 'Sheet',
  children: 'Body',
};

const tags = {
  value: ['one'],
  onValueChange: ignore,
  label: 'Tags',
};

const pick = (extra: object): ReactElement => {
  return <Autocomplete {...list} {...extra} />;
};

const choose = (extra: object): ReactElement => {
  return <Select {...list} {...extra} />;
};

const slide = (extra: object): ReactElement => {
  return <Slider {...range} {...extra} />;
};

const tag = (extra: object): ReactElement => {
  return <TagsInput {...tags} {...extra} />;
};

const navigate = (extra: object): ReactElement => {
  return (
    <NavigationMenu
      items={entries}
      label="Main"
      {...extra}
    />
  );
};

const pull = (extra: object): ReactElement => {
  return <Drawer {...sheet} {...extra} />;
};

const refused: readonly Refused[] = [
  {
    component: 'Autocomplete',
    extra: { composite: false },
    draw: pick,
  },
  {
    component: 'Autocomplete',
    extra: { defaultInputValue: 'One' },
    draw: pick,
  },
  {
    component: 'Select',
    extra: { composite: false },
    draw: choose,
  },
  {
    component: 'Slider',
    extra: { dir: 'rtl' },
    draw: slide,
  },
  {
    component: 'Slider',
    extra: { orientation: 'vertical' },
    draw: slide,
  },
  {
    component: 'Slider',
    extra: { defaultValue: 5 },
    draw: slide,
  },
  {
    component: 'Slider',
    extra: { minStepsBetweenThumbs: Infinity },
    draw: slide,
  },
  {
    component: 'TagsInput',
    extra: { dir: 'rtl' },
    draw: tag,
  },
  {
    component: 'NavigationMenu',
    extra: { dir: 'rtl' },
    draw: navigate,
  },
  {
    component: 'NavigationMenu',
    extra: { orientation: 'vertical' },
    draw: navigate,
  },
  {
    component: 'Drawer',
    extra: { snapPoints: ['100px', 1] },
    draw: pull,
  },
  {
    component: 'Drawer',
    extra: { defaultSnapPoint: 0.5 },
    draw: pull,
  },
];

const controlled = [
  {
    component: 'ColorPicker',
    drawn: (
      <ColorPicker
        value="#ff0000"
        onValueChange={ignore}
        label="Paint"
        name="paint"
      />
    ),
  },
  {
    component: 'RadioGroup',
    drawn: (
      <RadioGroup
        options={options}
        value="one"
        onValueChange={ignore}
        label="Pick"
      />
    ),
  },
  {
    component: 'RatingGroup',
    drawn: (
      <RatingGroup
        value={2}
        onValueChange={ignore}
        label="Stars"
      />
    ),
  },
];

// Ids count up from one drawing to the next.
const markup = (drawn: ReactElement): string => {
  render(drawn);

  const html = document.body.innerHTML.replaceAll(/_r_\w+_/g, 'id');

  cleanup();

  return html;
};

describe('What a component leaves out of its machine', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // First, since React says it once a page.
  it.each(controlled)('gives no input of $component a default beside its value', ({ drawn }) => {
    const complained = vi.spyOn(console, 'error').mockImplementation(ignore);

    render(drawn);

    expect(complained).not.toHaveBeenCalled();
  });

  it.each(kept)('writes none of $without at $at of $component', ({
    at,
    without,
    drawn,
  }) => {
    render(<Material dir="rtl">{drawn}</Material>);

    const part = document.querySelector(at);
    const written = without
      .filter((name) => {
        return part?.hasAttribute(name);
      });

    expect(part).not.toBeNull();
    expect(written).toEqual([]);
  });

  it.each(refused)('draws $component the same when handed $extra, which its types refuse', ({ extra, draw }) => {
    const plain = draw({});
    const given = draw(extra);
    const expected = markup(plain);
    const html = markup(given);

    expect(html).toBe(expected);
  });

  it('leaves the keys of a FileUpload to the button inside its zone', async () => {
    render(
      <FileUpload
        value={[]}
        onValueChange={ignore}
        label="Files"
      />,
    );

    const zone = document.querySelector('.burni-file-upload__zone') ?? document.body;
    const asks = vi.spyOn(HTMLInputElement.prototype, 'click');

    fireEvent.keyDown(zone, { key: 'Enter' });
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);

    expect(zone).not.toBe(document.body);
    expect(asks).not.toHaveBeenCalled();
  });

  it('takes any element into a pane, one that points at itself as well', async () => {
    const own: Loop = {};

    own.self = own;

    const Body: FC<Loop> = ({ self }) => {
      return self === own && 'Inside';
    };

    const body = (<Body {...own} />);

    const panes = [{ id: 'a', content: body }, { id: 'b', content: 'Beside' }];

    render(<PaneDivider label="Divider" panes={panes} />);
    await userEvent.tab();

    expect(document.body.textContent).toContain('Inside');
  });

  it('takes the id off a note on its way out, for the next one to have', async () => {
    const motion = document.createElement('style');

    motion.textContent = '[data-scope="collapsible"] { animation-name: fold; }';
    document.head.append(motion);

    const { rerender } = render(
      <Input
        label="Name"
        value=""
        onValueChange={ignore}
        error="Too short"
      />,
    );
    const id = screen.getByText('Too short').getAttribute('id');

    rerender(
      <Input
        label="Name"
        value=""
        onValueChange={ignore}
      />,
    );

    const leaving = await screen.findByText('Too short');

    motion.remove();

    expect(id).not.toBeNull();
    const hides = leaving.getAttribute('aria-hidden');
    const keeps = ['id', 'role']
      .filter((name) => {
        return leaving.hasAttribute(name);
      });

    expect(hides).toBe('true');
    expect(keeps).toEqual([]);
  });
});
