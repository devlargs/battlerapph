import { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { MantineProvider } from '@mantine/core';
import { useSiteSettings } from '@/store/useSiteSettings';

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

vi.mock('react-icons/lu', () => ({
  LuMoon: () => <div data-testid="moon-icon">Moon</div>,
  LuSun: () => <div data-testid="sun-icon">Sun</div>,
  LuPanelLeftClose: () => <div data-testid="panel-left-close">Panel Left Close</div>,
  LuPanelLeftOpen: () => <div data-testid="panel-left-open">Panel Left Open</div>,
}));

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <BrowserRouter>
      <MantineProvider>{children}</MantineProvider>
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

  (useSiteSettings as unknown as ReturnType<typeof vi.fn>).mockImplementation(
    (selector: (state: SiteSettingsState) => any) => selector(defaultState)
  );

  return defaultState;
};

export * from '@testing-library/react';
export { mockSiteSettings, customRender as render };
