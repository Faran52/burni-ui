import { endOfMonth, startOfMonth } from '@internationalized/date';
import * as datePicker from '@zag-js/date-picker';
import { normalizeProps, type PropTypes } from '@zag-js/react';

type Service = datePicker.Service;

// Zag 1.50 weighs a month by the focused day's number in it, which bars the month a limit falls in.
const byWholeMonths = (service: Service): Service => {
  const min = service.prop('min');
  const max = service.prop('max');
  const limits = new Map<unknown, unknown>([
    ['min', min && startOfMonth(min)],
    ['max', max && endOfMonth(max)],
  ]);

  const prop = new Proxy(service.prop, {
    apply: (read, _, [key]: Parameters<Service['prop']>): unknown => {
      return limits.get(key) ?? read(key);
    },
  });

  const widened: Service = {
    ...service,
    prop,
  };

  return widened;
};

export const connectCalendar = (service: Service): datePicker.Api<PropTypes> => {
  const months = service.context.get('view') === 'month';

  return datePicker.connect(months ? byWholeMonths(service) : service, normalizeProps);
};
