// A heading takes no focus of its own, and one given it this way stays out of the tab order.
export const focusHeading = (heading: HTMLElement): void => {
  if (heading.tabIndex < 0) {
    heading.tabIndex = -1;
  }

  heading.focus({ preventScroll: true });
};

// `pushState` tells nobody, and an app that follows the address listens for this.
export const pushAddress = (href: string): void => {
  if (window.location.hash === href) {
    return;
  }

  const oldURL = window.location.href;

  window.history.pushState(null, '', href);

  const change = new HashChangeEvent('hashchange', {
    oldURL,
    newURL: window.location.href,
  });

  window.dispatchEvent(change);
};
