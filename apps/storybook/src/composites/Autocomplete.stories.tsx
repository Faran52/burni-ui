import {
  Autocomplete,
  type AutocompleteProps,
  type ListOption,
} from '@linteljs/design-react';
import {
  type FC,
  useRef,
  useState,
} from 'react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import {
  AGENTS,
  INVALID_CONTROL,
  MANY_OPTIONS,
} from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

interface RemoteProps {
  readonly field: AutocompleteProps;
}

type Story = StoryObj<typeof meta>;

const SEARCH_MS = 600;

// Stands in for a backend: the list is whatever the last response said it was.
const Remote: FC<RemoteProps> = ({ field }) => {
  const [value, setValue] = useState<string | null>(null);
  const [matches, setMatches] = useState<readonly ListOption[]>(MANY_OPTIONS);
  const [loading, setLoading] = useState(false);
  const inFlightRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  return (
    <div className="bound">
      <Autocomplete
        {...field}
        value={value}
        onValueChange={setValue}
        options={matches}
        loading={loading}
        onInputChange={(text) => {
          if (inFlightRef.current !== null) {
            clearTimeout(inFlightRef.current);
          }

          setLoading(true);

          inFlightRef.current = setTimeout(() => {
            setMatches(MANY_OPTIONS
              .filter((option) => {
                const isMatch = option.label
                  .toLowerCase()
                  .includes(text.toLowerCase());

                return isMatch;
              }));

            setLoading(false);
          }, SEARCH_MS);
        }}
      />
    </div>
  );
};

const meta = {
  title: 'Composites/Autocomplete',
  component: Autocomplete,
  tags: ['autodocs'],

  args: {
    options: AGENTS,
    value: null,
    label: 'Find an agent',
    hideLabel: false,
    size: 'md',
    disabled: false,
    allowCustom: false,
    loading: false,
    async: false,
    emptyLabel: 'No matches',
    loadingLabel: 'Searching',
    toggleLabel: 'Show options',
    onValueChange: fn(),
  },

  argTypes: {
    options: { control: 'object' },
    value: { control: 'text' },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    placeholder: { control: 'text' },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    disabled: { control: 'boolean' },
    invalid: INVALID_CONTROL,
    allowCustom: {
      control: 'boolean',
      description: 'Offers what was typed as a row rather than as a hint.',
    },
    loading: {
      control: 'boolean',
      description: 'A spinner in the field, never an empty list, which says the wrong thing.',
    },
    async: {
      control: 'boolean',
      description: 'Windows the list instead of drawing it whole.',
    },
    emptyLabel: { control: 'text' },
    loadingLabel: { control: 'text' },
    toggleLabel: { control: 'text' },
    hint: { control: 'text' },
    error: {
      control: 'text',
      description: 'Wired as aria-errormessage. Passing one is what makes the field invalid.',
    },
    onInputChange: {
      description: 'Pass it and filtering is yours, so the list can be remote.',
      table: { disable: true },
    },
    createLabel: {
      description: 'Names the row that offers what was typed. The caller translates it.',
      table: { disable: true },
    },
    onValueChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <Autocomplete
          {...args}
          onValueChange={(value) => {
            updateArgs({ value });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof Autocomplete>;

export default meta;

export const Playground: Story = {};

export const Small: Story = {
  args: { size: 'sm' },
};

export const AllowCustom: Story = {
  args: {
    allowCustom: true,
    createLabel: (value) => {
      return `Add "${value}" as a new agent`;
    },
  },
};

export const Loading: Story = {
  args: {
    loading: true,
    loadingLabel: 'Searching five thousand sessions',
  },
};

export const NoMatches: Story = {
  args: {
    options: [],
    emptyLabel: 'Nothing here answers to that.',
  },
};

export const WithHint: Story = {
  args: { hint: 'Type three letters to narrow the list.' },
};

export const Invalid: Story = {
  args: { error: 'An agent is required.' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const HiddenLabel: Story = {
  args: {
    hideLabel: true,
    placeholder: 'Find an agent',
  },
};

export const RemoteAndVirtualised: Story = {
  args: {
    async: true,
    label: 'Find a session',
    placeholder: 'Type to search 5,000',
  },
  render: (args) => {
    return <Remote field={args} />;
  },
};
