import * as datePicker from '@zag-js/date-picker';
import { normalizeProps, type PropTypes } from '@zag-js/react';

export const connectCalendar = (service: datePicker.Service): datePicker.Api<PropTypes> => {
  return datePicker.connect(service, normalizeProps);
};
