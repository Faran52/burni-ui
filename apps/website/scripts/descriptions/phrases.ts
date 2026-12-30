export type Descriptions = Readonly<Record<string, string>>;

export const OPEN = 'Controls whether it is open. Leave it off and it opens and closes by itself.';
export const STARTS_OPEN = 'Whether it starts open, when `open` is not set.';
export const POSTED_NAME = 'The name its value is posted under in a form.';
export const ON_TEXT = 'Fires on every change to the text, with the new text.';
export const PLACEHOLDER = 'Shown dimmed while the field is empty. It does not replace the label.';
export const FOCUS_ON_OPEN = 'Returns the element to focus on opening. `false` leaves the focus alone, `null` '
  + 'uses the default.';
export const FOCUS_ON_CLOSE = 'Returns the element to focus on closing.';
export const RESTORE_FOCUS = 'Gives the focus back on closing to whatever had it before.';
export const TRAP_FOCUS = 'Keeps the keyboard focus inside while it is open.';
export const LOCK_SCROLL = 'Stops the page behind from scrolling while it is open.';
export const OPEN_DELAY = 'Milliseconds the pointer rests on the trigger before it opens.';
export const CLOSE_DELAY = 'Milliseconds from the pointer leaving to it closing.';
export const LOOP_FOCUS = 'Lets the arrow keys go from the last one round to the first, and back.';
export const HIGHLIGHTED = 'Controls which row is highlighted, by its value.';
export const STARTS_HIGHLIGHTED = 'The value of the row highlighted at first, when `highlightedValue` is not set.';
export const ON_HIGHLIGHT = 'Fires when the highlight moves to another row.';
export const POINTER_DOWN_OUTSIDE = 'Fires when the pointer is pressed outside it.';
export const FOCUS_OUTSIDE = 'Fires when the focus moves outside it.';
export const INTERACT_OUTSIDE = 'Fires on a press or a focus outside it.';
export const TRIGGER_SIZE = 'The size of the button that opens it: `sm` or `md`.';
export const TRIGGER_VARIANT = 'The look of the button that opens it: `primary`, `subtle`, `ghost` or `destructive`.';
export const BUTTON_VARIANT = '`primary` is filled for the main action, `subtle` is quieter, `ghost` has no '
  + 'surface until it is pointed at, and `destructive` is filled for an action that deletes.';
export const PLACEMENT = 'The side of the trigger it opens on. It moves to another side when there is no room.';
export const UNIQUE_NAME = 'Its own name in the list, unique among the items.';
export const OPTION_VALUE = 'What is reported when it is chosen. Unique in the list.';
