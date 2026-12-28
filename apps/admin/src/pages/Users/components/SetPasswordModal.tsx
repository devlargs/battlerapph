import { useEffect, useState } from 'react';
import { Button, Flex, Modal, PasswordInput, Text } from '@mantine/core';
import { useSetOwnPassword, useSetUserPassword, type User } from '@/api/users';
import { useLoginStore } from '@/pages/Auth/store/useLogin';
import { handleApiError } from '@/utils/handleApiError';
import { showSuccessToast } from '@/utils/showSuccessToast';

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 200;
/** The auth service's own limit, which applies when changing your own password. */
const MAX_OWN_PASSWORD_LENGTH = 72;

interface SetPasswordModalProps {
  /** The account whose password is set; `null` keeps the modal closed. */
  user: User | null;
  onClose: () => void;
}

/** Gives a user who forgot their password a new one, or a superadmin their own. */
export function SetPasswordModal({ user, onClose }: SetPasswordModalProps) {
  const setUserPassword = useSetUserPassword();
  const setOwnPassword = useSetOwnPassword();
  const currentUserId = useLoginStore((e) => e.currentUser?.id);
  const isOwn = user !== null && user.id === currentUserId;
  const isPending = setUserPassword.isPending || setOwnPassword.isPending;
  const maxLength = isOwn ? MAX_OWN_PASSWORD_LENGTH : MAX_PASSWORD_LENGTH;
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setPassword('');
    setConfirmPassword('');
    setSubmitted(false);
  }, [user?.id]);

  const lengthError =
    password.length < MIN_PASSWORD_LENGTH
      ? `At least ${MIN_PASSWORD_LENGTH} characters`
      : password.length > maxLength
        ? `At most ${maxLength} characters`
        : null;
  const matchError = password !== confirmPassword ? 'Passwords do not match' : null;

  const onSubmit = async () => {
    setSubmitted(true);
    if (!user || lengthError || matchError) return;
    try {
      if (isOwn) {
        await setOwnPassword.mutateAsync(password);
        showSuccessToast('Your password has been changed');
      } else {
        await setUserPassword.mutateAsync({ userId: user.id, password });
        showSuccessToast(`Password set for ${user.emailAddress}`);
      }
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <Modal
      opened={user !== null}
      onClose={() => !isPending && onClose()}
      title="Set password"
      centered
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <Flex direction="column" gap="md">
          <Text size="sm">
            {isOwn ? (
              <>
                Set a new password for your own account, <b>{user.emailAddress}</b>. You stay signed
                in here.
              </>
            ) : (
              <>
                Set a new password for <b>{user?.emailAddress}</b>. They can sign in with it right
                away; tell them the new password yourself.
              </>
            )}
          </Text>
          <PasswordInput
            label="New Password"
            required
            data-autofocus
            autoComplete="new-password"
            disabled={isPending}
            value={password}
            error={submitted && lengthError}
            onChange={(e) => setPassword(e.currentTarget.value)}
          />
          <PasswordInput
            label="Confirm Password"
            required
            autoComplete="new-password"
            disabled={isPending}
            value={confirmPassword}
            error={submitted && !lengthError && matchError}
            onChange={(e) => setConfirmPassword(e.currentTarget.value)}
          />
          <Flex gap="md" justify="flex-end">
            <Button color="gray" disabled={isPending} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={isPending}>
              Set password
            </Button>
          </Flex>
        </Flex>
      </form>
    </Modal>
  );
}
