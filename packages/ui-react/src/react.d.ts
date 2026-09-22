import 'react';

/*
 * React types a style object as known CSS properties only, so every custom property needs a cast
 * at the call site. Declaring them once removes the reason to reach for one.
 */
declare module 'react' {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
