import { Option } from '@internal';

import type * as select from '@zag-js/select';
import type { FC } from 'react';
import type { SelectOption } from '../Select.tsx';

export interface SelectOptionRowProps {
  readonly api: select.Api;
  readonly option: SelectOption;
}

export const SelectOptionRow: FC<SelectOptionRowProps> = ({ api, option }) => {
  return (
    <Option
      label={option.label}
      detail={option.detail}
      icon={option.icon}
      disabled={option.disabled}
      selectable
      rowProps={api.getItemProps({ item: option })}
      indicatorProps={api.getItemIndicatorProps({ item: option })}
    />
  );
};
