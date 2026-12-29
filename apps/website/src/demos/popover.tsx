import { Popover, Switch } from '@burni-ui/react';
import { useState } from 'react';

export const Basic = () => {
  const [failed, setFailed] = useState(false);

  return (
    <Popover trigger="Filters" title="Filters">
      <Switch
        label="Failed only"
        showLabel
        checked={failed}
        onChange={setFailed}
      />
    </Popover>
  );
};
