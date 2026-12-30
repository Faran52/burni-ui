import { A_TO_C } from './descriptions/aToC.ts';
import { D_TO_H } from './descriptions/dToH.ts';
import { I_TO_O } from './descriptions/iToO.ts';
import {
  type Descriptions,
  OPEN,
  PLACEHOLDER,
  PLACEMENT,
  POSTED_NAME,
  STARTS_OPEN,
} from './descriptions/phrases.ts';
import { P_TO_S } from './descriptions/pToS.ts';
import { T_TO_Z } from './descriptions/tToZ.ts';

// For a name that neither OWN nor the source describes, so each has to be true wherever it lands.
export const COMMON: Descriptions = {
  className: 'Class names added beside the kit\'s own, to place or restyle it.',
  clearLabel: 'Names the button that empties the field.',
  closeLabel: 'Names the close button.',
  copiedLabel: 'Names the copy button once the text is copied, and is announced.',
  copyLabel: 'Names the copy button.',
  defaultOpen: STARTS_OPEN,
  detail: 'Secondary text that says more than the label.',
  disabled: 'Turns it off, so it cannot be used or changed.',
  error: 'Says what is wrong, under the control, and marks the control as invalid.',
  form: 'The `id` of the form it posts with, when it stands outside that form.',
  formatOptions: 'How the number is written, as options of `Intl.NumberFormat`: a currency, a percentage, the '
    + 'decimals.',
  hideLabel: 'Hides the label from view and keeps it for a screen reader.',
  hideTitle: 'Hides the title from view and keeps it for a screen reader.',
  hint: 'Help under the control, which a screen reader reads with it.',
  href: 'Where the link goes.',
  icon: 'A mark drawn with the label.',
  invalid: 'Marks the control as wrong without a message. An `error` does so by itself.',
  label: 'Names the field, on the page and for a screen reader.',
  maxLength: 'The most characters it takes.',
  name: POSTED_NAME,
  note: 'A line of text that follows the title and says more.',
  onClose: 'Fires when the reader asks to close it. Set `open` to `false` here.',
  onInput: 'Fires on every change to the text, with the new text.',
  onOpenChange: 'Fires when it opens or closes, with whether it is now open.',
  open: OPEN,
  orientation: '`horizontal` lays the parts out in a row, `vertical` in a column.',
  placeholder: PLACEHOLDER,
  placement: PLACEMENT,
  readOnly: 'Shows the value and stops it being changed.',
  required: 'Marks the field as one to fill in before its form is sent.',
  size: 'The size of the control: `sm` is the smaller one, `md` the usual one.',
};

// By component or shape, then by property. Read before the source comment.
export const OWN: Readonly<Record<string, Descriptions>> = {
  ...A_TO_C,
  ...D_TO_H,
  ...I_TO_O,
  ...P_TO_S,
  ...T_TO_Z,
};
