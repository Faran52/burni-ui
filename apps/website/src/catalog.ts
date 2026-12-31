import { reference } from './generated/reference.ts';
import { nameOf } from './utils/routeUtils.ts';

export interface Entry {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
}

export interface Category {
  readonly slug: string;
  readonly title: string;
  readonly entries: readonly Entry[];
}

const CATEGORIES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  'General': {
    'button': 'Starts an action. Use a link to go somewhere.',
    'button-group': 'Keeps related buttons together under one name.',
    'icon-button': 'A button drawn as an icon, with its name in a tooltip.',
    'toggle': 'A button that stays pressed until it is pressed again.',
    'clipboard': 'Copies a value and says that it did.',
    'link-overlay': 'Makes a whole surface follow one link.',
  },
  'Layout': {
    'stack': 'Lines things up in a row or a column, with even gaps.',
    'card': 'Groups what belongs together on a raised surface.',
    'panel': 'A titled region inside a page.',
    'material': 'Chooses glass or flat for everything inside it.',
    'aspect-ratio': 'Holds a shape at any width.',
    'pane-divider': 'Splits a space into panes the reader can resize.',
    'resize-handle': 'Resizes one pane of a layout the app already has.',
    'scroll-area': 'Scrolls long content behind quiet scrollbars.',
    'section-header': 'Names a section and holds its action.',
    'divider-label': 'A rule with words in it.',
    'eyebrow': 'The small label above a heading or a figure.',
  },
  'Navigation': {
    'bottom-navigation': 'The few main pages of an app, along the bottom of a phone.',
    'breadcrumb': 'Shows where a page sits, and the way back up.',
    'context-menu': 'A list of actions behind a right click.',
    'menu': 'A list of actions behind a button.',
    'navigation-menu': 'The pages of a site, some behind panels.',
    'pagination': 'Moves through a long list a page at a time.',
    'sidebar': 'The pages of an app, down its side.',
    'steps': 'Walks through a task in order.',
    'table-of-contents': 'Links to the headings of a page, with the one in view marked.',
    'tabs': 'Switches between views of the same thing.',
    'skip-nav': 'Lets a keyboard user jump past the navigation.',
  },
  'Inputs': {
    'input': 'One line of text.',
    'textarea': 'Several lines of text.',
    'number-input': 'A number, typed or stepped.',
    'date-input': 'A date, typed a part at a time.',
    'date-picker': 'A date, typed or picked from a month.',
    'time-picker': 'A time, typed or picked on a dial.',
    'password-input': 'A secret, with a way to see it.',
    'pin-input': 'A short code, one box for each character.',
    'tags-input': 'Several short values in one field.',
    'field': 'Gives a control of your own a label, a hint and an error.',
    'fieldset': 'Groups fields under one name, and disables them together.',
    'input-group': 'Joins a field to what goes before or after it.',
    'editable': 'Text that becomes a field when you edit it.',
    'select': 'Picks one option from a list.',
    'native-select': 'The platform’s own picker, best on phones.',
    'autocomplete': 'Picks one option by typing part of it.',
    'listbox': 'A list of options that is always open.',
    'checkbox': 'Turns one thing on, as part of a form.',
    'checkbox-group': 'Several checkboxes under one question.',
    'radio-group': 'Picks one of a few options, all in view.',
    'rating-group': 'Rates something out of a few stars.',
    'calendar': 'A month on the page, to pick a day or a range from.',
    'segmented-control': 'Picks one of a few short options, like a view.',
    'toggle-group': 'A set of toggles that work as one control.',
    'switch': 'Turns a setting on or off at once.',
    'color-picker': 'Picks a colour by eye, by code or from swatches.',
    'signature-pad': 'A place to sign with a finger, a pen or the pointer.',
    'slider': 'Picks a value by feel from a range.',
    'file-upload': 'Takes files, dropped in or chosen.',
    'image-cropper': 'Cuts a picture down to the part that matters.',
    'angle-slider': 'Sets an angle by turning a dial.',
  },
  'Data display': {
    'table': 'Rows and columns, from a handful to thousands.',
    'carousel': 'Slides in a row, a page of them at a time.',
    'accordion': 'Sections that open one at a time or together.',
    'disclosure': 'Shows or hides one piece of detail.',
    'disclosure-card': 'A card that opens to show more.',
    'marquee': 'A row that scrolls by itself, and stops for a reader.',
    'avatar': 'A person’s picture, or their initials.',
    'badge': 'A short label on something else.',
    'status': 'Says what state something is in, in words and colour.',
    'metric-card': 'One figure and what it means.',
    'bar-row': 'Compares a few values as bars.',
    'code-block': 'Several lines of code, coloured and copyable.',
    'code-line': 'One command, ready to copy.',
    'diff': 'What changed in one file or several, line by line.',
    'output-block': 'What a program printed.',
    'prose': 'Longer text, such as what a Markdown parser drew.',
    'qr-code': 'A link or a text to read with a phone.',
    'timer': 'Counts down to nothing, or up from it.',
    'empty-state': 'What to show when there is nothing yet.',
  },
  'Feedback': {
    'alert': 'A message that stays until its cause is gone.',
    'toast': 'A message that comes and goes by itself.',
    'progress-linear': 'How far along something is, as a bar.',
    'progress-circular': 'How far along something is, as a ring.',
    'spinner': 'Work is going on, with no end in sight yet.',
    'loader': 'A whole region is loading.',
    'skeleton': 'The shape of what is about to arrive.',
  },
  'Overlays': {
    'dialog': 'Asks for attention before anything else goes on.',
    'alert-dialog': 'Confirms something that is hard to undo.',
    'drawer': 'A panel that slides in from an edge of the screen.',
    'floating-panel': 'A window over the page that can be moved and resized.',
    'popover': 'A small panel beside the button that opened it.',
    'hover-card': 'A preview of what a link leads to.',
    'tooltip': 'A few words about a control.',
    'tour': 'Steps that point at the parts of a page, one after another.',
  },
};

const titleOf = (slug: string): string => {
  return slug
    .split('-')
    .map((word) => {
      return word === 'qr'
        ? 'QR'
        : `${word
          .charAt(0)
          .toUpperCase()}${word.slice(1)}`;
    })
    .join('');
};

export const categories: readonly Category[] = Object.entries(CATEGORIES)
  .map(([title, entries]) => {
    const category = {
      slug: nameOf(title),
      title,
      entries: Object.entries(entries)
        .map(([slug, summary]) => {
          const entry = {
            slug,
            title: titleOf(slug),
            summary,
          };

          return entry;
        }),
    };

    return category;
  });

export const componentsOf = (slug: string) => {
  return reference
    .filter((component) => {
      return component.slug === slug;
    });
};
