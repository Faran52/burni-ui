// @vitest-environment node
import { renderToString } from 'react-dom/server';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { portal, portalToBody } from './portalUtils.tsx';

describe('portals on a server', () => {
  it('draws nothing, since there is no body to draw into', () => {
    const markup = renderToString(
      <main>
        {portal('popup')}
        {portalToBody('dialog')}
      </main>,
    );

    expect(markup).toBe('<main></main>');
  });
});
