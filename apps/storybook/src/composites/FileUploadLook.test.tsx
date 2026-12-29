import { FileUpload, type FileUploadProps } from '@burni-ui/react';
import { type FC, useState } from 'react';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  still,
} from '../utils/lookUtils.ts';

const stage = createStage();

const GROUP = '.burni-file-upload';
const ZONE = '.burni-file-upload__zone';
const PICKER = '.burni-file-upload__zone input';
const NAME = '.burni-file-upload__name';
const NOTE = '.burni-file-upload__note';
const BUTTON = '.burni-file-upload__zone button';

const log = new File(['started'], 'build.log', { type: 'text/plain' });
const photo = new File(['pixels'], 'photo.png', { type: 'image/png' });
const long = new File(['long'], `${'long'.repeat(60)}.txt`, { type: 'text/plain' });
const empty: readonly File[] = [];
const several = [log, long];

const Held: FC<Partial<FileUploadProps>> = ({ value: initial = empty, ...props }) => {
  const [value, setValue] = useState(initial);

  return (
    <form>
      <FileUpload
        label="Logs"
        name="logs"
        {...props}
        value={value}
        onValueChange={setValue}
      />
    </form>
  );
};

const look = (selector: string, name: string): string => {
  const element = one(selector);

  return getComputedStyle(element)
    .getPropertyValue(name);
};

const drag = (type: string, selector: string, ...files: File[]): DragEvent => {
  const dataTransfer = new DataTransfer();

  for (const file of files) {
    dataTransfer.items.add(file);
  }

  dataTransfer.dropEffect = 'copy';

  const event = new DragEvent(type, {
    bubbles: true,
    cancelable: true,
    dataTransfer,
  });

  one(selector).dispatchEvent(event);

  return event;
};

const posted = (): string[] => {
  const form = document.querySelector('form') ?? undefined;

  return new FormData(form)
    .getAll('logs')
    .map((entry) => {
      return entry instanceof File ? entry.name : entry;
    });
};

describe('FileUpload', () => {
  it('lights up under a file, and goes out when it leaves', async () => {
    await stage.draw(<Held />);

    const calm = look(ZONE, 'border-top-color');

    drag('dragover', ZONE, log);

    await expect.poll(() => {
      return look(ZONE, 'border-top-color');
    }).not.toBe(calm);

    drag('dragleave', ZONE, log);

    await expect.poll(() => {
      return look(ZONE, 'border-top-color');
    }).toBe(calm);
  });

  it('keeps the page when a file is dropped where it is not taken', async () => {
    await stage.draw(<Held disabled />);

    const over = drag('dragover', GROUP, log);

    expect(over.defaultPrevented).toBe(true);
    expect(over.dataTransfer?.dropEffect).toBe('none');
  });

  it('says why a file was refused, in the colour of an error', async () => {
    await stage.draw(
      <Held
        accept="text/plain"
        value={several}
        maxFiles={3}
      />,
    );

    await userEvent.upload(one(PICKER), photo);

    await expect.poll(() => {
      return all(NOTE).length;
    }).toBe(3);

    const colours = all(NOTE)
      .map((note) => {
        return getComputedStyle(note).color;
      });
    const accepted = colours.at(0);
    const refused = colours.at(-1);

    const files = posted();

    expect(refused).not.toBe(accepted);
    expect(files).toEqual([log.name, long.name]);
  });

  it('opens the picker from anywhere in the zone, once', async () => {
    await stage.draw(<Held />);

    let opened = 0;

    one(PICKER)
      .addEventListener('click', (event) => {
        event.preventDefault();
        opened += 1;
      });

    const corner = {
      position: {
        x: 8,
        y: 8,
      },
    };

    await userEvent.click(one(ZONE), corner);

    await expect.poll(() => {
      return opened;
    }).toBe(1);

    await userEvent.click(one(BUTTON));

    await expect.poll(() => {
      return opened;
    }).toBe(2);
  });

  it('cuts a long name rather than stretching its box', async () => {
    await stage.draw(<Held value={several} />);

    const { width } = one(GROUP).getBoundingClientRect();
    const [, name] = all(NAME);
    const scroll = name?.scrollWidth ?? 0;
    const shown = name?.clientWidth ?? 0;

    expect(width).toBe(600);
    expect(scroll).toBeGreaterThan(shown);
    expect(shown).toBeLessThan(600);
  });

  it('borders the zone when it is wrong, and puts the error under it', async () => {
    await stage.draw(<Held />);

    const calm = look(ZONE, 'border-top-color');

    await stage.draw(<Held error="Add the log" />);

    await expect.poll(() => {
      return look(ZONE, 'border-top-color');
    }).not.toBe(calm);

    await still('.burni-field__fold');

    const zone = one(ZONE).getBoundingClientRect();
    const error = one('.burni-field__error').getBoundingClientRect();

    expect(error.top).toBeGreaterThanOrEqual(zone.bottom);
  });

  it('fades and lets go of the pointer while disabled', async () => {
    await stage.draw(<Held disabled />);

    const opacity = look(GROUP, 'opacity');
    const events = look(GROUP, 'pointer-events');

    expect(opacity).toBe('0.5');
    expect(events).toBe('none');
  });

  it('takes the keyboard to the button, and not to the zone', async () => {
    await stage.draw(<Held />);

    const before = look(BUTTON, 'outline-style');

    await userEvent.tab();

    const after = look(BUTTON, 'outline-style');

    expect(before).toBe('none');
    expect(after).toBe('solid');
  });

  it('keeps a hidden label for a reader, off the screen', async () => {
    await stage.draw(<Held hideLabel />);

    const { offsetWidth, textContent } = one('.burni-field__label');

    expect(offsetWidth).toBe(1);
    expect(textContent).toBe('Logs');
  });
});
