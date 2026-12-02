import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import { STORAGE } from '@/constants/storage';
import { useLoginStore } from '@/pages/Auth/store/useLogin';

import '@testing-library/jest-dom';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { UserDropdown } from './UserDropdown';

const mockNavigate = vi.fn();
const mockRemoveItem = vi.fn();

Object.defineProperty(window, 'localStorage', {
  value: {
    removeItem: mockRemoveItem,
  },
  writable: true,
});

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock('@mantine/modals', () => ({
  modals: {
    openConfirmModal: vi.fn(),
  },
}));

vi.mock('@/pages/Auth/store/useLogin', () => ({
  useLoginStore: vi.fn(),
}));

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
);

const customRender = (ui: React.ReactElement) => {
  return render(ui, { wrapper: TestWrapper });
};

describe('UserDropdown', () => {
  const mockSetCurrentUser = vi.fn();
  const mockCurrentUser = {
    name: 'John Doe',
    email: 'john@example.com',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useLoginStore as unknown as ReturnType<typeof vi.fn>).mockImplementation((selector) =>
      selector({
        currentUser: mockCurrentUser,
        setCurrentUser: mockSetCurrentUser,
      })
    );
  });

  it('renders user avatar with initials', () => {
    customRender(<UserDropdown />);
    const avatar = screen.getByText('JD');
    expect(avatar).toBeInTheDocument();
  });

  it('displays user name in dropdown', async () => {
    customRender(<UserDropdown />);
    const avatar = screen.getByText('JD');
    fireEvent.click(avatar);

    await waitFor(() => {
      const greeting = screen.getByText(`Hi, ${mockCurrentUser.name}`);
      expect(greeting).toBeInTheDocument();
    });
  });

  it('shows logout confirmation modal when logout is clicked', async () => {
    customRender(<UserDropdown />);
    const avatar = screen.getByText('JD');
    fireEvent.click(avatar);

    await waitFor(() => {
      const logoutButton = screen.getByRole('menuitem', { name: /logout/i });
      fireEvent.click(logoutButton);
    });

    expect(modals.openConfirmModal).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Confirm Logout',
        centered: true,
        confirmProps: { color: 'red' },
        labels: { confirm: 'Yes', cancel: 'No' },
      })
    );
  });

  it('handles logout confirmation', async () => {
    (modals.openConfirmModal as unknown as ReturnType<typeof vi.fn>).mockImplementation(
      ({ onConfirm }) => {
        onConfirm();
      }
    );

    customRender(<UserDropdown />);
    const avatar = screen.getByText('JD');
    fireEvent.click(avatar);

    await waitFor(() => {
      const logoutButton = screen.getByRole('menuitem', { name: /logout/i });
      fireEvent.click(logoutButton);
    });

    expect(mockRemoveItem).toHaveBeenCalledWith(STORAGE.accessToken);
    expect(mockSetCurrentUser).toHaveBeenCalledWith(null);
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('renders avatar with empty initials when no user name is provided', () => {
    (useLoginStore as unknown as ReturnType<typeof vi.fn>).mockImplementation((selector) =>
      selector({
        currentUser: null,
        setCurrentUser: mockSetCurrentUser,
      })
    );

    customRender(<UserDropdown />);
    const avatar = screen.getByTestId('user-avatar');
    expect(avatar).toBeInTheDocument();
  });
});
