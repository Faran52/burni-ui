import { useTooltip } from '@hooks/useTooltip.tsx';

import type { FC } from 'react';

export interface FullLabelProps {
  readonly label: string;
  readonly rowId: string | undefined;
  readonly open: boolean;
}

// Beside the row it names, by pointer or keyboard: the row's own id anchors it.
export const FullLabel: FC<FullLabelProps> = ({
  label,
  rowId,
  open,
}) => {
  const { surface } = useTooltip({
    content: label,
    placement: 'right',
    open,
    ids: { trigger: rowId },
  });

  return surface;
};
