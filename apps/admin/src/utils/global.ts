import dayjs from 'dayjs';
import { DATE_FORMAT } from '@/constants/formats';

export const GLOBAL_STYLES = {
  '.datepicker-container div[data-month-level="true"]': {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
};

export const formatDate = (date: string) => {
  return dayjs(date).format(`${DATE_FORMAT} HH:mm`);
};
