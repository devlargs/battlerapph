import { notifications } from '@mantine/notifications';
import { STORAGE } from '@/constants/storage';

export function handleGraphQLError(error: unknown, fallbackMessage = 'Something went wrong') {
  const errors = (error as any)?.response?.errors;
  const title = errors?.[0]?.message ?? fallbackMessage;

  notifications.clean();
  notifications.show({
    title,
    message: '',
    color: 'red',
    position: 'top-right',
  });

  if (title === 'Unauthorized') {
    localStorage.removeItem(STORAGE.accessToken);
    setTimeout(() => {
      window.location.href = '/';
    }, 1500);
  }
}
