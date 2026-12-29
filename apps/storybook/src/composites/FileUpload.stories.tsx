import { FileUpload, type FileUploadProps } from '@burni-ui/react';
import { type FC, useState } from 'react';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const log = new File(['Build started'], 'build.log', { type: 'text/plain' });
const notes = new File(['What changed'], 'release-notes.md', { type: 'text/markdown' });

// A file does not survive the trip through updateArgs.
const HeldFiles: FC<FileUploadProps> = (props) => {
  const [value, setValue] = useState(props.value);

  return (
    <FileUpload
      {...props}
      value={value}
      onValueChange={setValue}
    />
  );
};

const meta = {
  title: 'Composites/FileUpload',
  component: FileUpload,
  tags: ['autodocs'],

  args: {
    label: 'Attachments',
    hideLabel: false,
    value: [],
    onValueChange: fn(),
    maxFiles: 3,
    required: false,
    readOnly: false,
    disabled: false,
  },

  argTypes: {
    value: { table: { disable: true } },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    accept: {
      control: 'text',
      description: 'Mime types, like image/*, or a record of a mime type to its extensions.',
    },
    maxFiles: {
      control: 'number',
      description: 'At 1, a new file takes the place of the old one.',
    },
    maxFileSize: {
      control: 'number',
      description: 'In bytes.',
    },
    dropLabel: { control: 'text' },
    chooseLabel: { control: 'text' },
    removeLabel: { table: { disable: true } },
    refusalLabel: { table: { disable: true } },
    name: {
      control: 'text',
      description: 'A control with no name posts nothing.',
    },
    form: { control: 'text' },
    required: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: INVALID_CONTROL,
    hint: {
      control: 'text',
      description: 'Guidance, wired as aria-describedby.',
    },
    error: {
      control: 'text',
      description: 'Wired as aria-errormessage. Passing one is what makes the field invalid.',
    },
    onValueChange: { table: { disable: true } },
  },

  render: (args) => {
    return <HeldFiles {...args} />;
  },
} satisfies Meta<typeof FileUpload>;

export default meta;

export const Playground: Story = {};

export const WithFiles: Story = {
  args: {
    value: [log, notes],
    hint: 'Up to 3 files.',
  },
};

export const ImagesOnly: Story = {
  args: {
    accept: 'image/*',
    maxFileSize: 1_000_000,
    hint: 'Up to 3 images of 1 MB each.',
  },
};

export const Invalid: Story = {
  args: { error: 'Add the build log.' },
};

export const ReadOnly: Story = {
  args: {
    readOnly: true,
    value: [log, notes],
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    value: [log],
  },
};
