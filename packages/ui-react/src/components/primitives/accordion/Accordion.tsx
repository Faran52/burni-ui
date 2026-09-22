import {
  accordionStyles as styles,
  cx,
  passthrough,
} from '@linteljs/ui';
import * as accordion from '@zag-js/accordion';
import { normalizeProps, useMachine } from '@zag-js/react';
import { useId } from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { AccordionRow } from './partials/AccordionRow.tsx';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export interface AccordionItem {
  readonly value: string;
  // Has to be worth reading closed, because most of them never get opened.
  readonly summary: ReactNode;
  readonly content: ReactNode;
  readonly meta?: ReactNode | undefined;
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
  readonly mark?: ReactNode | undefined;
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
  ...rest
}) => {
  const id = useId();

  const service = useMachine(accordion.machine, {
    id,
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

  return (
    <div
      {...passthrough(rest)}
      {...machinePart(
        api.getRootProps(),
        cx('lnt-accordion', className),
        styles.root,
        orientation === 'horizontal' && styles.rootHorizontal,
      )}
    >
      {items.map((item) => {
        return (
          <AccordionRow
            key={item.value}
            api={api}
            item={item}
            mark={mark}
          />
        );
      })}
    </div>
  );
};
