import { notifications } from '@mantine/notifications';

export const showSuccessToast = (title: string) => {
  notifications.clean();
  notifications.show({
    title,
    message: '',
    color: 'green',
    position: 'top-right',
  });
};
