import {
  accordionStyles as styles,
  cx,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as accordion from '@zag-js/accordion';
import { normalizeProps } from '@zag-js/react';
import {
  type FC,
  type ReactNode,
  useId,
} from 'react';

import { AccordionRow } from './partials/AccordionRow.tsx';

export interface AccordionItem {
  readonly value: string;
  readonly summary: ReactNode;
  readonly content: ReactNode;
  readonly meta?: ReactNode;
  readonly disabled?: boolean | undefined;
}

export interface AccordionProps extends PassthroughProps {
  readonly items: readonly AccordionItem[];
  // Controlled. Leave it off and `defaultValue` starts the machine, which then owns it.
  readonly value?: readonly string[] | undefined;
  readonly defaultValue?: readonly string[] | undefined;
  readonly onValueChange?: ((value: readonly string[]) => void)
    | undefined;
  readonly multiple?: boolean | undefined;
  // False and the open section cannot be closed again, only replaced.
  readonly collapsible?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly orientation?: 'horizontal' | 'vertical' | undefined;
  readonly onFocusChange?: ((value: string | null) => void)
    | undefined;
  readonly mark?: ReactNode;
  readonly className?: string | undefined;
}

export const Accordion: FC<AccordionProps> = ({
  items,
  value,
  defaultValue,
  onValueChange,
  multiple = false,
  collapsible = true,
  disabled = false,
  orientation = 'vertical',
  onFocusChange,
  mark,
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();

  const service = useMachine(accordion.machine, {
    id,
    ids: { root: elementId },
    value: value === undefined ? undefined : [...value],
    defaultValue: defaultValue === undefined ? undefined : [...defaultValue],
    multiple,
    collapsible,
    disabled,
    orientation,
    onValueChange: (details) => {
      onValueChange?.(details.value);
    },
    onFocusChange: (details) => {
      onFocusChange?.(details.value);
    },
  });

  const api = accordion.connect(service, normalizeProps);
  const horizontal = orientation === 'horizontal';

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-accordion', className),
    styles.root,
    horizontal && styles.rootHorizontal,
  );

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      {items
        .map((item) => {
          return (
            <AccordionRow
              key={item.value}
              api={api}
              item={item}
              mark={mark}
              horizontal={horizontal}
            />
          );
        })}
    </div>
  );
};
