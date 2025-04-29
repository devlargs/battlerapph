import { fireEvent, mockSiteSettings, render, screen } from '@/test-utils/test-utils';
import { Layout } from './Layout';

describe('Layout', () => {
  beforeEach(() => {
    mockSiteSettings();
  });

  it('renders the layout with title', () => {
    render(<Layout />);
    expect(screen.getByText('Battle Rap PH')).toBeInTheDocument();
  });

  it('toggles color scheme when clicking the theme button', () => {
    render(<Layout />);
    const themeButton = screen.getByLabelText('Settings');
    fireEvent.click(themeButton);
  });

  it('toggles menu collapse when clicking the collapse button', () => {
    const { setMenuCollapsed } = mockSiteSettings();
    render(<Layout />);
    const collapseButton = screen.getByTestId('panel-left-close').parentElement;
    fireEvent.click(collapseButton!);
    expect(setMenuCollapsed).toHaveBeenCalledWith(true);
  });

  it('toggles mobile menu when clicking the burger button', () => {
    render(<Layout />);
    const burgerButton = screen.getByTestId('burger-button');
    fireEvent.click(burgerButton);
  });
});
