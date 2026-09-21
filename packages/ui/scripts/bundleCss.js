/**
 * One stylesheet for the consumer. StyleX emits its atomic rules to one file and the residual
 * hand-written rules land in another; a consumer should not have to know that or get the order
 * right. Atomic first, so a residual rule targeting markup this package does not render still
 * wins on source order.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(import.meta.dirname, '..', 'dist');
const read = (name) => {
  try {
    return readFileSync(join(dist, name), 'utf8');
  }
  catch {
    return '';
  }
};

writeFileSync(
  join(dist, 'styles.css'),
  `${read('stylex.css')}\n${read('style.css')}`,
  'utf8',
);
