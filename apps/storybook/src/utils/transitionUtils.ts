import { one } from './lookUtils.ts';

// The styles that have set out for another value on an element since, however soon they got there.
export const setOut = (selector: string): ReadonlySet<string> => {
  const names = new Set<string>();
  const element = one(selector);

  element
    .addEventListener('transitionrun', ({ target, propertyName }) => {
      if (target === element) {
        names.add(propertyName);
      }
    });

  return names;
};
