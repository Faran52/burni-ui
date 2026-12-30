// @vitest-environment node
import { parseDate } from '@internationalized/date';
import { renderToString } from 'react-dom/server';
import {
  expect,
  it,
  vi,
} from 'vitest';

import { DatePicker } from './DatePicker.tsx';

it('draws the button of the popup on a server, which cannot ask how wide the window is', () => {
  const markup = renderToString(
    <DatePicker
      label="Visit"
      value={parseDate('2026-03-09')}
      onValueChange={vi.fn()}
    />,
  );

  expect(markup).toContain('aria-haspopup="grid"');
});
