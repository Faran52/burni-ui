import type { ListOption } from '@linteljs/design-react';
import type { ArgTypes } from '@storybook/react-vite';

export const AGENT_NAMES = [
  'Claude Code',
  'Codex',
  'Cursor',
  'Zed',
  'Aider',
  'Continue',
];

export const AGENTS: readonly ListOption[] = [
  {
    value: 'cc',
    label: 'Claude Code',
    detail: 'Anthropic',
    group: 'Agents',
  },
  {
    value: 'cx',
    label: 'Codex',
    detail: 'OpenAI',
    group: 'Agents',
  },
  {
    value: 'gm',
    label: 'Gemini CLI',
    detail: 'Google',
    group: 'Agents',
    disabled: true,
  },
  {
    value: 'zed',
    label: 'Zed',
    detail: 'Zed Industries',
    group: 'Editors',
  },
  {
    value: 'cu',
    label: 'Cursor',
    detail: 'Anysphere',
    group: 'Editors',
  },
  {
    value: 'co',
    label: 'Continue',
    detail: 'Continue Dev',
    group: 'Editors',
  },
];

export const MANY_OPTIONS: readonly ListOption[] = Array.from({ length: 5000 }, (_, i) => {
  const name = AGENT_NAMES[Math.floor(i / 834) % AGENT_NAMES.length] ?? 'Agent';

  const option = {
    value: `o${String(i)}`,
    label: `${name} session ${String(i)}`,
    detail: `${String((i * 37) % 2400)} turns`,
    group: name,
  };

  return option;
});

// For a prop whose unset value is a third state, which a boolean switch cannot show.
export const unsetOrBoolean = (unset: string): ArgTypes[string] => {
  const argType: ArgTypes[string] = {
    control: {
      type: 'inline-radio',
      labels: { undefined: unset },
    },
    options: [
      undefined,
      true,
      false,
    ],
  };

  return argType;
};

export const INVALID_CONTROL = unsetOrBoolean('from error');
