import { categories, type Category } from '../catalog.ts';

// Every word has to be found, so "color picker" finds ColorPicker.
export const matches = (query: string, text: string): boolean => {
  const held = text.toLowerCase();

  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => {
      return held.includes(word);
    });
};

export const searchCategories = (query: string): readonly Category[] => {
  return categories
    .map((category) => {
      const entries = category.entries
        .filter((entry) => {
          return matches(query, `${entry.title} ${entry.summary}`);
        });
      const kept = {
        ...category,
        entries,
      };

      return kept;
    })
    .filter((category) => {
      return category.entries.length > 0;
    });
};
