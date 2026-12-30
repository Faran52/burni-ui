import {
  AngleSlider,
  Autocomplete,
  Checkbox,
  ColorPicker,
  DateInput,
  Editable,
  FileUpload,
  NativeSelect,
  RadioGroup,
  RatingGroup,
  Select,
  SignaturePad,
  Slider,
  Switch,
  TagsInput,
  Toggle,
  ToggleGroup,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  all,
  createStage,
  one,
  still,
} from '../utils/lookUtils.ts';

import type { ReactNode } from 'react';

interface Said {
  readonly hint?: string;
  readonly error?: string;
}

const stage = createStage();
const noop = vi.fn();
const FOLD = '.burni-field__fold';
const ERROR = 'Choose another one, since this one was taken a while ago';
const PAINT = '#336699';
const TAGS = ['one'];
const OPTIONS = [{ value: 'a', label: 'Ada' }, { value: 'b', label: 'Bob' }];

const FIELDS: readonly (readonly [string, (said: Said) => ReactNode])[] = [
  ['AngleSlider', (said) => {
    return (
      <AngleSlider
        label="Turn"
        value={20}
        onValueChange={noop}
        {...said}
      />
    );
  }],
  ['Autocomplete', (said) => {
    return (
      <Autocomplete
        label="Name"
        options={OPTIONS}
        value={null}
        onValueChange={noop}
        {...said}
      />
    );
  }],
  ['Checkbox', ({ hint, error }) => {
    return (
      <Checkbox
        label="Send"
        checked={false}
        onCheckedChange={noop}
        detail={hint}
        error={error}
      />
    );
  }],
  ['ColorPicker', (said) => {
    return (
      <ColorPicker
        label="Colour"
        value={PAINT}
        onValueChange={noop}
        {...said}
      />
    );
  }],
  ['DateInput', (said) => {
    return (
      <DateInput
        label="Day"
        value={null}
        onValueChange={noop}
        {...said}
      />
    );
  }],
  ['Editable', (said) => {
    return (
      <Editable
        label="Name"
        value="Ada"
        onValueChange={noop}
        {...said}
      />
    );
  }],
  ['FileUpload', (said) => {
    return (
      <FileUpload
        label="Files"
        value={[]}
        onValueChange={noop}
        {...said}
      />
    );
  }],
  ['NativeSelect', (said) => {
    return (
      <NativeSelect
        label="Name"
        options={OPTIONS}
        value="a"
        onValueChange={noop}
        {...said}
      />
    );
  }],
  ['RadioGroup', (said) => {
    return (
      <RadioGroup
        label="Name"
        options={OPTIONS}
        value="a"
        onValueChange={noop}
        {...said}
      />
    );
  }],
  ['RatingGroup', (said) => {
    return (
      <RatingGroup
        label="Stars"
        value={3}
        onValueChange={noop}
        {...said}
      />
    );
  }],
  ['Select', (said) => {
    return (
      <Select
        label="Name"
        options={OPTIONS}
        value="a"
        onValueChange={noop}
        {...said}
      />
    );
  }],
  ['SignaturePad', (said) => {
    return (
      <SignaturePad
        label="Sign"
        value={[]}
        onValueChange={noop}
        {...said}
      />
    );
  }],
  ['Slider', (said) => {
    return (
      <Slider
        label="Volume"
        value={20}
        onValueChange={noop}
        {...said}
      />
    );
  }],
  ['Switch', ({ hint, error }) => {
    return (
      <Switch
        label="Wi-Fi"
        showLabel
        checked={false}
        onCheckedChange={noop}
        reason={hint}
        error={error}
      />
    );
  }],
  ['TagsInput', (said) => {
    return (
      <TagsInput
        label="Tags"
        value={TAGS}
        onValueChange={noop}
        {...said}
      />
    );
  }],
  ['Toggle', (said) => {
    return (
      <Toggle
        label="Bold"
        pressed={false}
        onPressedChange={noop}
        {...said}
      />
    );
  }],
  ['ToggleGroup', (said) => {
    return (
      <ToggleGroup
        label="Style"
        items={OPTIONS}
        value={[]}
        onValueChange={noop}
        {...said}
      />
    );
  }],
];

const easing = (): number => {
  return all(FOLD)
    .flatMap((element) => {
      return element.getAnimations();
    })
    .filter((animation) => {
      return animation instanceof CSSTransition;
    }).length;
};

const heightOf = (selector: string): number => {
  return one(selector).getBoundingClientRect().height;
};

const draw = async (node: ReactNode, width = 600): Promise<void> => {
  const place = { display: 'grid', width };

  await stage.draw(<div className="place" style={place}>{node}</div>);
};

describe('the note under a control', () => {
  it.each(FIELDS)('eases open in %s, and gives all its room back', async (_name, render) => {
    await draw(render({}));

    const rest = heightOf('.place');
    const notes = heightOf('.burni-field__notes');

    await draw(render({ error: ERROR }));
    await expect.poll(easing).toBeGreaterThan(0);

    const alerts = all('.burni-field__error[role="alert"]');

    await still(FOLD);

    const open = heightOf('.place');

    await draw(render({}));

    await expect.poll(() => {
      return all('.burni-field__error').length;
    }).toBe(0);

    const closed = heightOf('.place');

    expect(notes).toBe(0);
    expect(alerts).toHaveLength(1);
    expect(open).toBeGreaterThanOrEqual(rest);
    expect(closed).toBe(rest);
  });

  it.each(FIELDS)('wraps in a narrow place, and does not widen %s', async (_name, render) => {
    await draw(render({}), 150);

    const { scrollWidth: before } = one('.place');

    await draw(render({ hint: ERROR }), 150);
    await still(FOLD);

    const { scrollWidth: after } = one('.place');
    const { width, height } = one('.burni-field__hint').getBoundingClientRect();

    expect(after).toBe(before);
    expect(width).toBeLessThanOrEqual(150);
    expect(height).toBeGreaterThan(20);
  });

  it.each(['hint', 'error'])('stands on the line of the name in a Switch, as its %s opens', async (kind) => {
    const wifi = (said: Said): ReactNode => {
      return (
        <Switch
          label="Wi-Fi"
          showLabel
          checked={false}
          onCheckedChange={noop}
          reason={said.hint}
          error={said.error}
        />
      );
    };

    await draw(wifi({}));

    const { top: before } = one('.burni-switch__name').getBoundingClientRect();
    const tops: number[] = [];

    await draw(wifi({ [kind]: 'Off' }));

    await expect.poll(() => {
      const { top } = one('.burni-switch__name').getBoundingClientRect();

      tops.push(Math.abs(top - before));

      return easing();
    }, { interval: 16 }).toBe(0);

    const { bottom: name } = one('.burni-switch__name').getBoundingClientRect();
    const { bottom: note } = one(`.burni-field__${kind}`).getBoundingClientRect();

    const moved = Math.max(...tops);
    const apart = Math.abs(name - note);

    expect(moved).toBeLessThan(1);
    expect(apart).toBeLessThan(4);
  });
});
