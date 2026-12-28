import { useMachine } from '@hooks/useMachine.ts';
import * as collapsible from '@zag-js/collapsible';
import { normalizeProps, type PropTypes } from '@zag-js/react';
import {
  type FC,
  type ReactNode,
  useId,
} from 'react';

import type { Props as MachineProps } from '@zag-js/collapsible';

export type CollapsibleApi = collapsible.Api<PropTypes>;

export interface CollapsibleProps extends Omit<MachineProps, 'id'> {
  readonly children: (api: CollapsibleApi) => ReactNode;
}

// Draws nothing itself: a Disclosure, a card and an accordion row each draw their own parts.
export const Collapsible: FC<CollapsibleProps> = ({
  children,
  ...props
}) => {
  const id = useId();
  const service = useMachine(collapsible.machine, {
    ...props,
    id,
  });

  const content = children(collapsible.connect(service, normalizeProps));

  return content;
};
