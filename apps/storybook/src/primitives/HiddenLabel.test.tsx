import {
  Editable,
  NumberInput,
  PasswordInput,
  PinInput,
  RadioGroup,
} from '@linteljs/design-react';
import { createRoot } from 'react-dom/client';
import {
  expect,
  it,
  vi,
} from 'vitest';
import { page } from 'vitest/browser';

const DIGITS = ['', ''];
const OPTIONS = [
  {
    value: 'daily',
    label: 'Daily',
  },
];

it('keeps each hidden label for a reader and takes it off the page', async () => {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);

  root.render(
    <>
      <Editable
        value=""
        onValueChange={vi.fn()}
        label="Run name"
        hideLabel
      />
      <NumberInput
        value=""
        onValueChange={vi.fn()}
        label="Concurrency"
        hideLabel
      />
      <PasswordInput
        value=""
        onInput={vi.fn()}
        label="Passphrase"
        hideLabel
      />
      <PinInput
        value={DIGITS}
        onValueChange={vi.fn()}
        count={2}
        label="Code"
        hideLabel
      />
      <RadioGroup
        value="daily"
        onValueChange={vi.fn()}
        options={OPTIONS}
        label="Digest"
        hideLabel
      />
    </>,
  );

  const names = [
    'Run name',
    'Concurrency',
    'Passphrase',
    'Code',
    'Digest',
  ];

  for (const name of names) {
    const label = page.getByText(name, { exact: true });

    await expect.element(label).toBeInTheDocument();

    const { width, height } = label
      .element()
      .getBoundingClientRect();
    const longest = Math.max(width, height);

    expect(longest, name).toBeLessThanOrEqual(1);
  }

  root.unmount();
  host.remove();
});
