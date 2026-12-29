# burni-ui

A design system for React with the feel of macOS: springs, glass and full keyboard support.
Behaviour comes from [Zag](https://zagjs.com) and styles from [StyleX](https://stylexjs.com).

It is not on npm yet. The first release waits for the remaining components and a light mode.

| Package | What it holds |
| --- | --- |
| `@burni-ui/tokens` | Colours, type, radii and springs, as typed values and CSS custom properties |
| `@burni-ui/design` | Compiled styles, icons, motion and types, with no framework |
| `@burni-ui/react` | The components |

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

Properties that start with `--burni-` belong to a component and can change in any release.

## Documentation

`apps/website` is the documentation: a page for each component, with live examples, their code and
the full API. The API tables come from the components' own types and comments, and the code under an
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

## Licence

[MIT](LICENSE)
