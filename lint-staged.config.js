const config = {
  '*.{ts,tsx,mjs}': ['eslint --fix --max-warnings 0 --no-warn-ignored'],
  'packages/*/src/**/*.css': ['stylelint --fix'],
};

export default config;
