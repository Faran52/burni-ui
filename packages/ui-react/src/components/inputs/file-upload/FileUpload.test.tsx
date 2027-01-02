import {
  createEvent,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { type FC, useState } from 'react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Fieldset } from '../fieldset/Fieldset.tsx';

import { FileUpload, type FileUploadProps } from './FileUpload.tsx';

type OwnerProps = Partial<FileUploadProps>;

const log = new File(['started'], 'build.log', { type: 'text/plain' });
const notes = new File(['read me'], 'notes.txt', { type: 'text/plain' });
const photo = new File(['pixels'], 'photo.png', { type: 'image/png' });

const one = [log];
const two = [log, notes];
const none: readonly File[] = [];

const Owner: FC<OwnerProps> = ({ value: initial = none, ...props }) => {
  const [value, setValue] = useState(initial);

  return (
    <form aria-label="Report">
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

const posted = (): string[] => {
  const form = screen.getByRole<HTMLFormElement>('form');

  return new FormData(form)
    .getAll('logs')
    .map((entry) => {
      return entry instanceof File ? entry.name : entry;
    })
    .filter(Boolean);
};

const listed = (): (string | null)[] => {
  return screen.queryAllByRole('listitem')
    .map((row) => {
      return row.textContent;
    });
};

// The label opens the picker, so it is what the files are given to.
const choose = async (...files: File[]): Promise<void> => {
  const input = { selector: 'input' };
  const picker = screen.getByLabelText<HTMLInputElement>('Logs', input);
  const user = userEvent.setup({ applyAccept: false });

  await user.upload(picker, files);
};

describe('FileUpload', () => {
  it('lists the file that is chosen, and posts it', async () => {
    render(<Owner hint="The last run" />);

    await choose(log);

    const group = screen.getByRole('group', { name: 'Logs' });
    const hint = screen.getByText('The last run');
    const describedBy = group.getAttribute('aria-describedby');
    const rows = listed();
    const files = posted();

    expect(describedBy).toBe(hint.id);
    expect(rows).toEqual(['build.log7 byte']);
    expect(files).toEqual(['build.log']);
  });

  it('posts the files it is first drawn with', () => {
    render(<Owner maxFiles={3} value={two} />);

    const files = posted();

    expect(files).toEqual(['build.log', 'notes.txt']);
  });

  it('says why each file was refused, and does not post it', async () => {
    render(
      <Owner
        maxFiles={2}
        maxFileSize={10}
        accept="text/plain"
        value={one}
      />,
    );

    const heavy = new File(['far too much to read'], 'heavy.txt', { type: 'text/plain' });
    const third = new File(['three'], 'third.txt', { type: 'text/plain' });

    await choose(
      log,
      photo,
      photo,
      heavy,
      notes,
      third,
    );

    const rows = listed();
    const files = posted();

    expect(rows).toEqual([
      'build.log7 byte',
      'notes.txt7 byte',
      'build.logAlready added',
      'photo.pngThis type is not accepted',
      'heavy.txtToo large',
      'third.txtToo many files',
    ]);

    expect(files).toEqual(['build.log', 'notes.txt']);
  });

  it('keeps posting its file when a new one is refused', async () => {
    render(
      <Owner
        accept="text/plain"
        value={one}
        refusalLabel={(reason) => {
          return `No: ${reason}`;
        }}
      />,
    );

    await choose(photo);

    const refused = screen.getByText('No: type');
    const files = posted();

    expect(refused.textContent).toBe('No: type');
    expect(files).toEqual(['build.log']);
  });

  it('draws and posts what the owner kept when it turns a file down', async () => {
    const onValueChange = vi.fn();

    render(
      <form aria-label="Report">
        <FileUpload
          label="Logs"
          name="logs"
          value={one}
          onValueChange={onValueChange}
        />
      </form>,
    );

    await choose(notes);

    const rows = listed();
    const files = posted();

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith([notes]);
    expect(rows).toEqual(['build.log7 byte']);
    expect(files).toEqual(['build.log']);
  });

  it('removes a file, or a refusal, and leaves focus on the button', async () => {
    render(<Owner accept="text/plain" value={one} />);

    await choose(photo);

    const refusal = screen.getByRole('button', { name: 'Remove photo.png' });

    await userEvent.click(refusal);

    // The row that was taken out fades first.
    await expect.poll(listed).toEqual(['build.log7 byte']);

    const file = screen.getByRole('button', { name: 'Remove build.log' });

    await userEvent.click(file);

    await expect.poll(listed).toEqual([]);

    const files = posted();
    const button = screen.getByRole('button', { name: 'Choose file' });
    const focused = button === document.activeElement;

    expect(files).toEqual([]);
    expect(focused).toBe(true);
  });

  it('stops a form without a file, and takes the reader to the button', async () => {
    render(<Owner required error="Add the log" />);

    const form = screen.getByRole<HTMLFormElement>('form');
    const group = screen.getByRole('group');
    const error = screen.getByRole('alert');
    const errorMessage = group.getAttribute('aria-errormessage');
    const passes = form.checkValidity();

    form
      .querySelector<HTMLInputElement>('input[name="logs"]')
      ?.focus();

    const button = screen.getByRole('button', { name: 'Choose file' });
    const focused = button === document.activeElement;

    await choose(log);

    const passesNow = form.checkValidity();

    expect(errorMessage).toBe(error.id);
    expect(passes).toBe(false);
    expect(focused).toBe(true);
    expect(passesNow).toBe(true);
  });

  it('is only a list while read-only, and still posts', () => {
    render(
      <Owner
        readOnly
        required
        value={one}
      />,
    );

    const buttons = screen.queryAllByRole('button');
    const rows = listed();
    const files = posted();

    expect(buttons).toEqual([]);
    expect(rows).toEqual(['build.log7 byte']);
    expect(files).toEqual(['build.log']);
  });

  it('takes focus on its hidden field nowhere while read-only, having no button', () => {
    const { container } = render(<Owner readOnly required />);
    const fields = container.querySelectorAll<HTMLInputElement>('input[aria-hidden="true"]');

    expect(fields).toHaveLength(1);

    const taken = [...fields]
      .map((field) => {
        field.focus();

        return field === document.activeElement;
      });

    expect(taken).toEqual([true]);
  });

  it.each([
    {
      by: 'itself',
      own: true,
      group: false,
    },
    {
      by: 'its fieldset',
      own: false,
      group: true,
    },
  ])('takes nothing and posts nothing when disabled by $by', ({ own, group }) => {
    render(
      <form aria-label="Report">
        <Fieldset label="Run" disabled={group}>
          <FileUpload
            label="Logs"
            name="logs"
            disabled={own}
            value={one}
            onValueChange={vi.fn()}
          />
        </Fieldset>
      </form>,
    );

    const control = screen.getByRole('group', { name: 'Logs' });
    const disabled = within(control)
      .getAllByRole<HTMLButtonElement>('button')
      .map((button) => {
        return button.disabled;
      });
    const files = posted();

    expect(disabled).toEqual([true, true]);
    expect(files).toEqual([]);
  });

  it('has no button to give the focus to when it is read only', () => {
    const failed = vi.fn((event: ErrorEvent) => {
      event.preventDefault();
    });

    window.addEventListener('error', failed);

    render(
      <FileUpload
        label="Logs"
        readOnly
        value={[]}
        onValueChange={vi.fn()}
      />,
    );

    document.querySelector<HTMLInputElement>('.burni-file-upload__input')?.focus();
    window.removeEventListener('error', failed);

    const buttons = screen.queryAllByRole('button');

    expect(buttons).toEqual([]);
    expect(failed).not.toHaveBeenCalled();
  });

  it.each([
    {
      maxFiles: 1,
      drop: 'Drop a file here',
      choose: 'Choose file',
    },
    {
      maxFiles: 3,
      drop: 'Drop files here',
      choose: 'Choose files',
    },
  ])('asks for as many files as it takes: $maxFiles', ({
    maxFiles,
    drop,
    choose: asked,
  }) => {
    render(<Owner maxFiles={maxFiles} />);

    const zone = screen.queryByText(drop);
    const button = screen.queryByRole('button', { name: asked });
    const lists = screen.queryAllByRole('list');

    expect(zone).not.toBeNull();
    expect(button).not.toBeNull();
    expect(lists).toEqual([]);
  });

  it('gives every reason a file was refused, and keeps its posting field out of the tab order', async () => {
    const { container } = render(<Owner accept="text/plain" maxFileSize={2} />);

    await choose(photo);

    const rows = listed();
    const stop = container
      .querySelector('.burni-file-upload__input')
      ?.getAttribute('tabindex');

    expect(rows).toEqual(['photo.pngThis type is not accepted, Too large']);
    expect(stop).toBe('-1');
  });

  it('keeps the page from opening a file dropped beside the zone', () => {
    render(<Owner />);

    const label = screen.getByText('Logs');
    const over = createEvent.dragOver(label, { dataTransfer: { dropEffect: 'copy' } });

    fireEvent(label, over);

    expect(over.defaultPrevented).toBe(true);
    expect(over).toHaveProperty('dataTransfer.dropEffect', 'none');
  });
});
