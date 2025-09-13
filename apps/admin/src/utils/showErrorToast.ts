import { notifications } from '@mantine/notifications';

export const showErrorToast = (title: string) => {
    notifications.clean();
    notifications.show({
        title,
        message: '',
        color: 'red',
        position: 'top-right',
    });
};
