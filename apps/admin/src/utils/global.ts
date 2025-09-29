import { DATE_FORMAT } from '@/constants/formats';
import dayjs from 'dayjs';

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
