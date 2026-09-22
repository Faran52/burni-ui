export type Axis = 'block' | 'inline';

export type Align = 'start' | 'end';

/**
 * What a thing reports about itself.
 *
 * `neutral` is the absence of a tone, not a colour of its own: success is silence, so spending
 * colour on it spends the one thing the interface has to say something is wrong. `info` is a
 * status in its own right and not a synonym for neutral.
 */
export type Tone = 'neutral' | 'info' | 'success' | 'warn' | 'error';

// What an action does, which is a different axis: a button cannot be `success`, and a status
// cannot be `destructive`.
export type Intent = 'default' | 'destructive';
