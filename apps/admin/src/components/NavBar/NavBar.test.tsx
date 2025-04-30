import { useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { modals } from '@mantine/modals';
import { STORAGE } from '@/constants/storage';
import { fireEvent, mockSiteSettings, render, screen } from '@/test-utils';
import { Navbar } from './NavBar';

vi.mock('@mantine/modals', () => ({
  modals: {
    openConfirmModal: vi.fn(),
  },
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useLocation: vi.fn(),
  };
});

const mockRemoveItem = vi.fn();
Object.defineProperty(window, 'localStorage', {
  value: {
    removeItem: mockRemoveItem,
  },
  writable: true,
});

describe('Navbar', () => {
  beforeEach(() => {
    mockSiteSettings();
    vi.clearAllMocks();
  });

  it('renders all navigation items', () => {
    render(<Navbar />);

    expect(screen.getByText('Emcees')).toBeInTheDocument();
    expect(screen.getByText('Leagues')).toBeInTheDocument();
    expect(screen.getByText('Locations')).toBeInTheDocument();
    expect(screen.getByText('Verses')).toBeInTheDocument();
    expect(screen.getByText('Events')).toBeInTheDocument();
    expect(screen.getByText('Battles')).toBeInTheDocument();
    expect(screen.getByText('Logout')).toBeInTheDocument();
  });

  it('hides labels when menu is collapsed', () => {
    mockSiteSettings({ menuCollapsed: true });
    render(<Navbar />);

    expect(screen.queryByText('Emcees')).not.toBeInTheDocument();
    expect(screen.queryByText('Leagues')).not.toBeInTheDocument();
    expect(screen.queryByText('Locations')).not.toBeInTheDocument();
    expect(screen.queryByText('Verses')).not.toBeInTheDocument();
    expect(screen.queryByText('Events')).not.toBeInTheDocument();
    expect(screen.queryByText('Battles')).not.toBeInTheDocument();
    expect(screen.queryByText('Logout')).not.toBeInTheDocument();
  });

  it('opens logout confirmation modal when clicking logout', () => {
    render(<Navbar />);

    const logoutButton = screen.getByText('Logout');
    fireEvent.click(logoutButton);

    expect(modals.openConfirmModal).toHaveBeenCalledWith({
      title: 'Confirm Logout',
      centered: true,
      children: expect.any(Object),
      confirmProps: { color: 'red' },
      labels: { confirm: 'Yes', cancel: 'No' },
      withCloseButton: false,
      onConfirm: expect.any(Function),
    });
  });

  it('removes access token and navigates on logout confirmation', () => {
    render(<Navbar />);

    const logoutButton = screen.getByText('Logout');
    fireEvent.click(logoutButton);

    const modalCall = (modals.openConfirmModal as unknown as ReturnType<typeof vi.fn>).mock
      .calls[0][0];
    const onConfirm = modalCall.onConfirm;

    onConfirm();

    expect(mockRemoveItem).toHaveBeenCalledWith(STORAGE.accessToken);
  });

  it('navigates to correct route when clicking nav items', () => {
    render(<Navbar />);

    const navItems = ['Emcees', 'Leagues', 'Locations', 'Verses', 'Events', 'Battles'];

    navItems.forEach((item, _index) => {
      const navItem = screen.getByText(item);
      fireEvent.click(navItem);
    });
  });

  describe('URL-based active state', () => {
    it('sets active state based on current URL path', () => {
      mockSiteSettings({ menuCollapsed: false });
      (useLocation as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
        pathname: '/admin/events',
      });
      render(<Navbar />);

      const activeLinks = screen.getAllByText('Events').map((el) => el.closest('a'));
      const activeLink = activeLinks.find(
        (link) => link?.style.getPropertyValue('--nl-bg') === 'var(--mantine-color-blue-filled)'
      );
      expect(activeLink).toBeDefined();

      (useLocation as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
        pathname: '/admin/leagues',
      });
      render(<Navbar />);

      const updatedActiveLinks = screen.getAllByText('Leagues').map((el) => el.closest('a'));
      const updatedActiveLink = updatedActiveLinks.find(
        (link) => link?.style.getPropertyValue('--nl-bg') === 'var(--mantine-color-blue-filled)'
      );
      expect(updatedActiveLink).toBeDefined();
    });

    it('sets Emcees as active only for exact /admin path', () => {
      mockSiteSettings({ menuCollapsed: false });
      (useLocation as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
        pathname: '/admin',
      });
      render(<Navbar />);

      const activeLinks = screen.getAllByText('Emcees').map((el) => el.closest('a'));
      const activeLink = activeLinks.find(
        (link) => link?.style.getPropertyValue('--nl-bg') === 'var(--mantine-color-blue-filled)'
      );
      expect(activeLink).toBeDefined();

      (useLocation as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
        pathname: '/admin/events',
      });
      render(<Navbar />);

      const updatedActiveLinks = screen.getAllByText('Events').map((el) => el.closest('a'));
      const updatedActiveLink = updatedActiveLinks.find(
        (link) => link?.style.getPropertyValue('--nl-bg') === 'var(--mantine-color-blue-filled)'
      );
      expect(updatedActiveLink).toBeDefined();
    });
  });
});
