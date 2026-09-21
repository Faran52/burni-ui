import { Icon } from '@internal/icons/Icon.tsx';

import type * as select from '@zag-js/select';
import type { FC } from 'react';
import type { SelectOption } from '../Select.tsx';

export interface SelectOptionRowProps {
  readonly api: select.Api;
  readonly option: SelectOption;
}

export const SelectOptionRow: FC<SelectOptionRowProps> = ({ api, option }) => {
  return (
    <li {...api.getItemProps({ item: option })} className="lnt-option">
      {option.icon !== undefined && <span className="lnt-option__icon">{option.icon}</span>}
      <span className="lnt-option__text">
        {option.label}
        {option.detail !== undefined && (
          <span className="lnt-option__detail">{option.detail}</span>
        )}
      </span>
      {/* Always present and always reserving its width, so selecting does not shift the label. */}
      <span {...api.getItemIndicatorProps({ item: option })} className="lnt-option__state">
        <Icon name="check" />
      </span>
    </li>
  );
};
