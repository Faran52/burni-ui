import { createPortal } from 'react-dom';

import type { ReactNode } from 'react';

/**
 * A portal, or nothing on the server.
 *
 * Every popup in this kit leaves its subtree, because a Card sets `backdrop-filter` and a filter
 * creates a stacking context that no z-index and no `position: fixed` escapes. But there is no
 * `document` to leave into while rendering on a server, and reaching for one throws.
 *
 * Returning nothing there is correct rather than a workaround: a closed popup has nothing to show,
 * and a portal renders into a container outside the tree being hydrated, so its absence from the
 * server output is not a mismatch.
 */
export const portal = (children: ReactNode): ReactNode => {
  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(children, document.body);
};
