import { Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import type { User } from '@/api/users';
import { handleApiError } from '@/utils/handleApiError';
import { showSuccessToast } from '@/utils/showSuccessToast';

type SetBlocked = (input: { userId: string; blocked: boolean }) => Promise<unknown>;

/** Asks first, then blocks the account, or unblocks one that is blocked. */
export function confirmBlock(user: User, setBlocked: SetBlocked) {
  const blocked = !user.blockedAt;

  modals.openConfirmModal({
    title: blocked ? 'Block user' : 'Unblock user',
    centered: true,
    children: (
      <Text size="sm">
        {blocked ? (
          <>
            <b>{user.emailAddress}</b> is signed out on every device right away and cannot sign in
            again until you unblock them. What they already posted stays.
          </>
        ) : (
          <>
            <b>{user.emailAddress}</b> can sign in again with the same password or Google account.
          </>
        )}
      </Text>
    ),
    labels: { confirm: blocked ? 'Block' : 'Unblock', cancel: 'Cancel' },
    confirmProps: { color: blocked ? 'red' : 'blue' },
    onConfirm: async () => {
      try {
        await setBlocked({ userId: user.id, blocked });
        showSuccessToast(`${user.emailAddress} is ${blocked ? 'blocked' : 'unblocked'}`);
      } catch (error) {
        handleApiError(error);
      }
    },
  });
}
