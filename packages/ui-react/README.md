# @burni-ui/react

[![Build Status](https://img.shields.io/github/actions/workflow/status/Faran52/burni-ui/ci.yml?branch=main&logo=github&style=for-the-badge)](https://github.com/Faran52/burni-ui/actions/workflows/ci.yml)
[![Coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FFaran52%2Fburni-ui%2Fbadges%2Fcoverage.json&style=for-the-badge)](https://github.com/Faran52/burni-ui/actions/workflows/ci.yml?query=branch%3Amain)
[![npm](https://img.shields.io/npm/v/@burni-ui/react.svg?style=for-the-badge)](https://www.npmjs.com/package/@burni-ui/react)
[![React](https://img.shields.io/npm/dependency-version/@burni-ui/react/peer/react?style=for-the-badge&logo=react)](https://www.npmjs.com/package/@burni-ui/react)

React components with the feel of macOS: springs, glass and full keyboard support, built on Zag and
StyleX. The [documentation](https://faran52.github.io/burni-ui/) has live examples and the API of all 89.

```sh
npm install @burni-ui/react @burni-ui/design @burni-ui/tokens
```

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

It needs React 19 or later. In a framework with server components it is marked as client code already.

Part of [burni-ui](https://github.com/Faran52/burni-ui), under the MIT licence.
