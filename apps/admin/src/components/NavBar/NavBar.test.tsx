import { fireEvent, render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import { useSiteSettings } from '@/store/useSiteSettings';
import { Navbar } from './NavBar';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

vi.mock('@/store/useSiteSettings', () => ({
  useSiteSettings: vi.fn(),
}));

vi.mock('@mantine/modals', () => ({
  modals: {
    openConfirmModal: vi.fn(),
  },
}));

interface SiteSettings {
  menuCollapsed: boolean;
}

describe('Navbar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useSiteSettings as any).mockImplementation((selector: (state: SiteSettings) => boolean) =>
      selector({ menuCollapsed: false })
    );
  });

  const renderNavbar = () => {
    return render(
      <BrowserRouter>
        <MantineProvider>
          <Navbar />
        </MantineProvider>
      </BrowserRouter>
    );
  };

  it('renders all navigation items', () => {
    renderNavbar();

    expect(screen.getByText('Emcees')).toBeInTheDocument();
    expect(screen.getByText('Leagues')).toBeInTheDocument();
    expect(screen.getByText('Locations')).toBeInTheDocument();
    expect(screen.getByText('Verses')).toBeInTheDocument();
    expect(screen.getByText('Events')).toBeInTheDocument();
    expect(screen.getByText('Battles')).toBeInTheDocument();
    expect(screen.getByText('Logout')).toBeInTheDocument();
  });

  it('shows only icons when menu is collapsed', () => {
    (useSiteSettings as any).mockImplementation((selector: (state: SiteSettings) => boolean) =>
      selector({ menuCollapsed: true })
    );
    renderNavbar();

    expect(screen.queryByText('Emcees')).not.toBeInTheDocument();
    expect(screen.queryByText('Leagues')).not.toBeInTheDocument();
    expect(screen.queryByText('Locations')).not.toBeInTheDocument();
    expect(screen.queryByText('Verses')).not.toBeInTheDocument();
    expect(screen.queryByText('Events')).not.toBeInTheDocument();
    expect(screen.queryByText('Battles')).not.toBeInTheDocument();
    expect(screen.queryByText('Logout')).not.toBeInTheDocument();
  });

  it('opens logout confirmation modal when logout is clicked', () => {
    renderNavbar();

    const logoutButton = screen.getByText('Logout');
    fireEvent.click(logoutButton);

    expect(vi.mocked(modals.openConfirmModal)).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Confirm Logout',
        centered: true,
        confirmProps: { color: 'red' },
        labels: { confirm: 'Yes', cancel: 'No' },
      })
    );
  });
});
