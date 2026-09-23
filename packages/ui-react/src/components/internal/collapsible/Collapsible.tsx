import * as collapsible from '@zag-js/collapsible';
import { normalizeProps } from '@zag-js/react';
import { useId } from 'react';

import { useMachine } from '@hooks/useMachine.ts';

import type { Props as MachineProps } from '@zag-js/collapsible';
import type { PropTypes } from '@zag-js/react';
import type { FC, ReactNode } from 'react';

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

  return children(collapsible.connect(service, normalizeProps));
};
