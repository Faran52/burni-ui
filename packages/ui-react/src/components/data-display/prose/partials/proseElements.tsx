import { proseStyles as styles, reset } from '@burni-ui/design';

import { ProseCode } from './ProseCode.tsx';
import { proseElement } from './proseElement.tsx';
import { ProseCheck, ProseItem } from './ProseItem.tsx';
import { ProseTable } from './ProseTable.tsx';

// Keyed by tag, the shape react-markdown and MDX both take as `components`.
export const proseElements = {
  h1: proseElement('h1', styles.heading, styles.first),
  h2: proseElement('h2', styles.heading, styles.second),
  h3: proseElement('h3', styles.heading),
  h4: proseElement('h4', styles.heading, styles.quiet),
  h5: proseElement('h5', styles.heading, styles.quiet),
  h6: proseElement('h6', styles.heading, styles.quiet),
  p: proseElement('p', styles.block),
  a: proseElement('a', reset.focusRing, styles.link),
  strong: proseElement('strong', styles.strong),
  del: proseElement('del', styles.gone),
  ul: proseElement('ul', styles.block, styles.list, styles.bullets),
  ol: proseElement('ol', styles.block, styles.list, styles.numbers),
  li: ProseItem,
  input: ProseCheck,
  blockquote: proseElement('blockquote', styles.block, styles.quote),
  code: proseElement('code', styles.code),
  pre: ProseCode,
  kbd: proseElement('kbd', styles.key),
  table: ProseTable,
  th: proseElement('th', styles.headCell),
  td: proseElement('td', styles.cell),
  hr: proseElement('hr', styles.rule),
  img: proseElement('img', styles.image),
  section: proseElement('section', styles.notes),
} as const;
