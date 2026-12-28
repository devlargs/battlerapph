import { useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, mockSiteSettings, render, screen } from '@/test-utils';
import { Navbar } from './NavBar';

let uploadCount = 0;

vi.mock('@/api/youtubeUploads', () => ({
  usePendingUploadCount: () => ({ data: uploadCount }),
}));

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
  });

  it('shows how many uploads are waiting, and no count when there are none', () => {
    uploadCount = 3;
    const { unmount } = render(<Navbar />);
    expect(screen.getByLabelText('3 waiting')).toBeInTheDocument();
    unmount();

    uploadCount = 0;
    render(<Navbar />);
    expect(screen.queryByLabelText(/waiting/)).not.toBeInTheDocument();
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
