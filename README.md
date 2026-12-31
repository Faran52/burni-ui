# burni-ui

[![Build Status](https://img.shields.io/github/actions/workflow/status/Faran52/burni-ui/ci.yml?branch=main&logo=github&style=for-the-badge)](https://github.com/Faran52/burni-ui/actions/workflows/ci.yml)
[![Coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FFaran52%2Fburni-ui%2Fbadges%2Fcoverage.json&style=for-the-badge)](https://github.com/Faran52/burni-ui/actions/workflows/ci.yml?query=branch%3Amain)
[![npm](https://img.shields.io/npm/v/@burni-ui/react.svg?style=for-the-badge)](https://www.npmjs.com/package/@burni-ui/react)
[![React](https://img.shields.io/npm/dependency-version/@burni-ui/react/peer/react?style=for-the-badge&logo=react)](https://www.npmjs.com/package/@burni-ui/react)

React components with the feel of macOS: springs, glass and full keyboard support.
Behaviour comes from [Zag](https://zagjs.com) and styles from [StyleX](https://stylexjs.com).

**[Documentation and live examples](https://faran52.github.io/burni-ui/)**

- **92 components**, from a button to a date picker, a table and a tour.
- **Glass or flat.** Glass that bends what is behind it, as clear as you set it, or plain surfaces.
- **Dark and light**, repainted by one accent colour.
- **For every reader.** Works from the keyboard, checked for accessibility, still for reduced motion.
- **Typed throughout**, with no build step for your app to add.

## Install

```sh
npm install @burni-ui/react @burni-ui/design @burni-ui/tokens
```

| Package | What it holds |
| --- | --- |
| `@burni-ui/react` | The components |
| `@burni-ui/design` | Compiled styles, icons, motion and types, with no framework |
| `@burni-ui/tokens` | Colours, type, corners, glass and springs, as typed values and CSS custom properties |

## Use

React 19 or later. Load the two stylesheets once, at the root of the app:

```tsx
import '@burni-ui/tokens/tokens.css';
import '@burni-ui/design/styles.css';

import { Button, Material } from '@burni-ui/react';

export const App = () => {
  return (
    <Material>
      <Button variant="primary">Save changes</Button>
    </Material>
  );
};
```

`Material` chooses how everything inside it is drawn. `chrome` is glass and shadow, for controls
that float over content. `flat` is ink on paper, for the content itself.

Toasts need one `ToastProvider` at the root. Nothing else needs a provider.

### Theme

Custom properties without a prefix are the public theme. Redeclare them on `:root`: some are worked
out there from others, and popups are drawn at the end of the body, so a change further in misses them.

```css
:root {
  --primary: #0a7d5a;
}
```

The kit is dark until `<html data-theme="light">` says otherwise. `--glass-clear` sets how much the
glass lets through, from 0, tinted, to 1, clear. The
[theming guide](https://faran52.github.io/burni-ui/#/guides/theming) lists every property.

Properties that start with `--burni-` belong to a component and can change in any release.

## Run the documentation

`apps/website` has a page for each component, with live examples, their code and the full API. The API tables come from the components' own types and comments, and the code under an
example is cut from the file that runs, so neither can fall behind.

```sh
pnpm install
pnpm build
cd apps/website && pnpm dev     # http://localhost:6010
cd apps/storybook && pnpm dev   # http://localhost:6006, every state of every component
```

To document a component, add `apps/website/src/demos/<name>.tsx` with one export for each example,
and a line in `src/catalog.ts`. The comment above an export is the text above its example.

## Work on it

See [CONTRIBUTING.md](CONTRIBUTING.md) for the layout, the rules and the checks.

See [CHANGELOG.md](CHANGELOG.md) for what changed.

## Licence

[MIT](LICENSE)
