import { notifications } from '@mantine/notifications';

export const showInfoToast = (title: string) => {
  notifications.clean();
  notifications.show({
    title,
    message: '',
    color: 'blue',
    position: 'top-right',
  });
};
