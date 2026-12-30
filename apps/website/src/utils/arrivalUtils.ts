import { useLayoutEffect, useRef } from 'react';

import { placeOf, readAddress } from './routeUtils.ts';

const SITE = 'burni-ui';

const headingOf = (place: HTMLElement): HTMLElement => {
  return place.querySelector('h1') ?? place;
};

// What a browser does by itself when a page loads: name it, show its top and put the reader there.
export const useArrival = (page: string): void => {
  const lastRef = useRef(page);

  useLayoutEffect(() => {
    const main = document.getElementById(page);
    const address = readAddress();
    const wanted = placeOf(address);
    const place = document.getElementById(wanted) ?? main;

    if (main === null || place === null) {
      return;
    }

    const opening = lastRef.current === page;

    lastRef.current = page;
    document.title = page === placeOf() ? SITE : `${headingOf(main).innerText} · ${SITE}`;

    if (opening && place === main) {
      return;
    }

    place.scrollIntoView({ block: 'start' });

    if (opening) {
      return;
    }

    const heading = headingOf(place);

    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    main.dataset.arriving = '';
  }, [page]);
};
