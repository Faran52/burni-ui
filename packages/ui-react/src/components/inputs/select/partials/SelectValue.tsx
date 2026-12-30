import { part, selectStyles as styles } from '@burni-ui/design';
import { type FC, useState } from 'react';

export interface SelectValueProps {
  readonly label: string;
  // Nothing is chosen, so the label is the placeholder.
  readonly waiting: boolean;
}

interface Change {
  readonly count: number;
  readonly now: SelectValueProps;
  readonly left: SelectValueProps | undefined;
}

// The label that was there fades out under the one that takes its place.
export const SelectValue: FC<SelectValueProps> = ({ label, waiting }) => {
  const [change, setChange] = useState<Change>({
    count: 0,
    now: {
      label,
      waiting,
    },
    left: undefined,
  });

  const {
    count,
    now,
    left,
  } = change;

  if (now.label !== label || now.waiting !== waiting) {
    setChange({
      count: count + 1,
      now: {
        label,
        waiting,
      },
      left: now,
    });
  }

  return (
    <>
      <span
        key={`now-${String(count)}`}
        {...part(
          'burni-select__value',
          styles.value,
          waiting && styles.valuePlaceholder,
          left !== undefined && styles.valueArriving,
        )}
      >
        {label}
      </span>
      {left !== undefined && (
        <span
          key={`left-${String(count)}`}
          aria-hidden="true"
          {...part(
            'burni-select__left',
            styles.value,
            left.waiting && styles.valuePlaceholder,
            styles.valueLeaving,
          )}
        >
          {left.label}
        </span>
      )}
    </>
  );
};
