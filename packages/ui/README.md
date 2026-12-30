# @burni-ui/design

The half of burni-ui that needs no framework: compiled styles, icons, motion and types.

An app loads its stylesheet once, after the one from `@burni-ui/tokens`:

```ts
import '@burni-ui/tokens/tokens.css';
import '@burni-ui/design/styles.css';
```

The rest is what `@burni-ui/react` is built from. Import from it directly only to write a binding for
another framework, and expect its exports to change between minor versions.

Part of [burni-ui](https://github.com/Faran52/burni-ui), under the MIT licence. See the [documentation](https://faran52.github.io/burni-ui/).
