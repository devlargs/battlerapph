import { notifications } from '@mantine/notifications';

export function handleGraphQLError(error: unknown, fallbackMessage = 'Something went wrong') {
  const errors = (error as any)?.response?.errors;
  const title = errors?.[0]?.message ?? fallbackMessage;

  notifications.show({
    title,
    message: '',
    color: 'red',
  });
}
