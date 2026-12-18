import { ReactElement } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, RenderOptions } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { MantineProvider } from '@mantine/core';
import { useSettings } from '@/pages/SiteSettings/store/useSiteSettings';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

vi.mock('@/pages/SiteSettings/store/useSiteSettings', () => ({
  useSettings: vi.fn(),
}));

vi.mock('@/lib/supabase', () => ({
  IMAGES_BUCKET: 'images',
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    },
  },
}));

vi.mock('react-icons/lu', () => ({
  LuMoon: () => <div data-testid="moon-icon">Moon</div>,
  LuSun: () => <div data-testid="sun-icon">Sun</div>,
  LuPanelLeftClose: () => <div data-testid="panel-left-close">Panel Left Close</div>,
  LuPanelLeftOpen: () => <div data-testid="panel-left-open">Panel Left Open</div>,
  LuMessageSquare: () => <div data-testid="message-square-icon">Message Square</div>,
  LuPhone: () => <div data-testid="phone-icon">Phone</div>,
  LuSettings: () => <div data-testid="settings-icon">Settings</div>,
  LuX: () => <div data-testid="x-icon">X</div>,
}));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <MantineProvider>{children}</MantineProvider>
      </QueryClientProvider>
    </BrowserRouter>
  );
};

const customRender = (ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) =>
  render(ui, { wrapper: Providers, ...options });

type SiteSettingsState = {
  menuCollapsed: boolean;
  setMenuCollapsed: (collapsed: boolean) => void;
};

const mockSiteSettings = (state: Partial<SiteSettingsState> = {}) => {
  const defaultState: SiteSettingsState = {
    menuCollapsed: false,
    setMenuCollapsed: vi.fn(),
    ...state,
  };

  (useSettings as unknown as ReturnType<typeof vi.fn>).mockImplementation(
    (selector: (state: SiteSettingsState) => any) => selector(defaultState)
  );

  return defaultState;
};

export * from '@testing-library/react';
export { mockSiteSettings, customRender as render };
