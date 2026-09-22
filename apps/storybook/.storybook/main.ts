import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs'],
  framework: '@storybook/react-vite',
  // The kit ships compiled class names, so nothing here parses a component to document it.
  typescript: { reactDocgen: false },
};

export default config;
