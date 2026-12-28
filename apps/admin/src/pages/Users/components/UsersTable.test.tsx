import { useLoginStore } from '@/pages/Auth/store/useLogin';
import { fireEvent, render, screen, waitFor, within } from '@/test-utils';
import type { UserRole } from '@/types/database';
import { UsersTable } from './UsersTable';

const { setOwn, setUser, users } = vi.hoisted(() => {
  const user = (id: string, role: string) => ({
    id,
    username: id,
    firstName: null,
    lastName: null,
    emailAddress: `${id}@example.com`,
    image: null,
    role,
    createdAt: '2026-01-01',
  });
  return {
    setOwn: vi.fn(),
    setUser: vi.fn(),
    users: [user('boss', 'superadmin'), user('staff', 'admin'), user('fan', 'user')],
  };
});

vi.mock('@/api/users', () => ({
  USER_ROLES: ['user', 'admin', 'superadmin'],
  useUsersQuery: () => ({ data: { items: users, pageInfo: undefined }, isLoading: false }),
  useDeleteUser: () => ({ mutateAsync: vi.fn() }),
  useSetOwnPassword: () => ({ mutateAsync: setOwn, isPending: false }),
  useSetUserPassword: () => ({ mutateAsync: setUser, isPending: false }),
}));

const signIn = (id: string, role: UserRole) =>
  useLoginStore.getState().setCurrentUser({ id, name: id, email: `${id}@example.com`, role });

const row = (id: string) => within(screen.getByText(`${id}@example.com`).closest('tr')!);
const passwordButton = (id: string) => row(id).queryByRole('button', { name: 'Set password' });

const submit = async (id: string, password: string, confirmation = password) => {
  fireEvent.click(passwordButton(id)!);
  const dialog = within(await screen.findByRole('dialog'));
  fireEvent.change(dialog.getByLabelText(/New Password/), { target: { value: password } });
  fireEvent.change(dialog.getByLabelText(/Confirm Password/), { target: { value: confirmation } });
  fireEvent.click(dialog.getByRole('button', { name: 'Set password' }));
};

describe('UsersTable passwords', () => {
  beforeEach(() => {
    setOwn.mockReset().mockResolvedValue(undefined);
    setUser.mockReset().mockResolvedValue({ success: true });
  });

  afterEach(() => useLoginStore.getState().setCurrentUser(null));

  it('offers a superadmin every row, their own included', () => {
    signIn('boss', 'superadmin');
    render(<UsersTable />);

    expect(passwordButton('boss')).toBeTruthy();
    expect(passwordButton('staff')).toBeTruthy();
    expect(passwordButton('fan')).toBeTruthy();
    expect(row('boss').queryByRole('button', { name: 'Delete' })).toBeNull();
  });

  it('offers an admin only `user` rows, not their own', () => {
    signIn('staff', 'admin');
    render(<UsersTable />);

    expect(passwordButton('boss')).toBeNull();
    expect(passwordButton('staff')).toBeNull();
    expect(passwordButton('fan')).toBeTruthy();
  });

  it("sets a superadmin's own password through their session", async () => {
    signIn('boss', 'superadmin');
    render(<UsersTable />);

    await submit('boss', 'new-password');

    await waitFor(() => expect(setOwn).toHaveBeenCalledWith('new-password'));
    expect(setUser).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it("sets someone else's password through the admin action", async () => {
    signIn('boss', 'superadmin');
    render(<UsersTable />);

    await submit('fan', 'new-password');

    await waitFor(() =>
      expect(setUser).toHaveBeenCalledWith({ userId: 'fan', password: 'new-password' })
    );
    expect(setOwn).not.toHaveBeenCalled();
  });

  it.each([
    ['short', 'short', 'At least 8 characters'],
    ['x'.repeat(73), 'x'.repeat(73), 'At most 72 characters'],
    ['new-password', 'other-password', 'Passwords do not match'],
  ])('refuses an own password %s confirmed as %s', async (password, confirmation, message) => {
    signIn('boss', 'superadmin');
    render(<UsersTable />);

    await submit('boss', password, confirmation);

    expect(await screen.findByText(message)).toBeTruthy();
    expect(setOwn).not.toHaveBeenCalled();
  });

  it('keeps the window open when the password is refused', async () => {
    signIn('boss', 'superadmin');
    setOwn.mockRejectedValue(new Error('New password should be different'));
    render(<UsersTable />);

    await submit('boss', 'same-password');

    await waitFor(() => expect(setOwn).toHaveBeenCalled());
    expect(screen.getByRole('dialog')).toBeTruthy();
  });
});
