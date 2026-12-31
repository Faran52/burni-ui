import type { FC } from 'react';

interface SketchProps {
  // What opens, for a component that shows nothing until it is opened.
  readonly kind: string;
}

const KINDS = [
  'alert-dialog',
  'context-menu',
  'dialog',
  'drawer',
  'floating-panel',
  'hover-card',
  'menu',
  'popover',
  'skip-nav',
  'toast',
  'tooltip',
  'tour',
];

export const isSketched = (slug: string): boolean => {
  return KINDS.includes(slug);
};

// The parts a panel is drawn from. The styles say which of them each kind shows, and where.
export const Sketch: FC<SketchProps> = ({ kind }) => {
  return (
    <span className="sketch" data-kind={kind}>
      <span className="sketch-anchor" />
      <span className="sketch-panel">
        <span className="sketch-line" />
        <span className="sketch-line" />
        <span className="sketch-line" />
        <span className="sketch-action" />
      </span>
    </span>
  );
};
