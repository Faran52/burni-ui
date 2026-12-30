# @burni-ui/tokens

The values behind burni-ui: colours, type, corners, glass and motion.

As CSS custom properties, which every component reads. Redeclare one on `:root` to change it:

```ts
import '@burni-ui/tokens/tokens.css';
```

```css
:root {
  --primary: #0a7d5a;
}
```

And as typed data, for a chart or a canvas that cannot read CSS:

```ts
import { accents, radius, springs } from '@burni-ui/tokens';
```

The [theming guide](https://faran52.github.io/burni-ui/#/guides/theming) lists the names and what each is for.

Part of [burni-ui](https://github.com/Faran52/burni-ui), under the MIT licence.
