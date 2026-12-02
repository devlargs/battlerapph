import { notifications } from '@mantine/notifications';
import { STORAGE } from '@/constants/storage';

export function handleGraphQLError(error: unknown, fallbackMessage = 'Something went wrong') {
  const errors = (error as any)?.response?.errors;
  let title = errors?.[0]?.message ?? fallbackMessage;

  if (errors[0]?.extensions.code === 'BAD_REQUEST') {
    const originalError = errors?.[0]?.extensions?.originalError;
    const message = originalError?.message;

    if (message?.[0]) {
      title = message?.[0];
    }
  }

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
