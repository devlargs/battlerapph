import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test-utils';
import { LegacyPagination } from './LegacyPagination';

vi.mock('react-icons/gr', () => ({
  GrNext: () => <div data-testid="next-icon">Next</div>,
  GrPrevious: () => <div data-testid="previous-icon">Previous</div>,
}));

describe('LegacyPagination', () => {
  const defaultProps = {
    hasNextPage: true,
    hasPreviousPage: true,
    onPrevPage: vi.fn(),
    onNextPage: vi.fn(),
    onRowsPerPageChange: vi.fn(),
    rowsPerPage: 10,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders all elements correctly', () => {
    render(<LegacyPagination {...defaultProps} />);

    expect(screen.getByText('Rows per page')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument();
    expect(screen.getByTestId('previous-icon')).toBeInTheDocument();
    expect(screen.getByTestId('next-icon')).toBeInTheDocument();
  });

  it('disables previous button when hasPreviousPage is false', () => {
    render(<LegacyPagination {...defaultProps} hasPreviousPage={false} />);

    const prevButton = screen.getByRole('button', { name: /previous/i });
    expect(prevButton).toBeDisabled();
    expect(prevButton).toHaveAttribute('data-disabled', 'true');
  });

  it('disables next button when hasNextPage is false', () => {
    render(<LegacyPagination {...defaultProps} hasNextPage={false} />);

    const nextButton = screen.getByRole('button', { name: /next/i });
    expect(nextButton).toBeDisabled();
    expect(nextButton).toHaveAttribute('data-disabled', 'true');
  });

  it('calls onPrevPage when previous button is clicked', async () => {
    render(<LegacyPagination {...defaultProps} />);

    const prevButton = screen.getByRole('button', { name: /previous/i });
    await userEvent.click(prevButton);

    expect(defaultProps.onPrevPage).toHaveBeenCalledTimes(1);
  });

  it('calls onNextPage when next button is clicked', async () => {
    render(<LegacyPagination {...defaultProps} />);

    const nextButton = screen.getByRole('button', { name: /next/i });
    await userEvent.click(nextButton);

    expect(defaultProps.onNextPage).toHaveBeenCalledTimes(1);
  });

  it('calls onRowsPerPageChange when rows per page is changed', async () => {
    render(<LegacyPagination {...defaultProps} />);

    const select = screen.getByRole('textbox');
    await userEvent.click(select);

    const option = await screen.findByText('25');
    await userEvent.click(option);

    expect(defaultProps.onRowsPerPageChange).toHaveBeenCalledWith('25');
  });

  it('displays correct rows per page value', () => {
    render(<LegacyPagination {...defaultProps} rowsPerPage={25} />);

    const select = screen.getByRole('textbox');
    expect(select).toHaveValue('25');
  });

  it('has all required rows per page options', async () => {
    render(<LegacyPagination {...defaultProps} />);

    const select = screen.getByRole('textbox');
    await userEvent.click(select);

    const options = ['5', '10', '25', '50', '100'];
    for (const option of options) {
      const optionElement = await screen.findByText(option);
      expect(optionElement).toBeInTheDocument();
    }
  });

  it('renders with correct layout properties', () => {
    render(<LegacyPagination {...defaultProps} />);

    const container = screen.getByText('Rows per page').parentElement?.parentElement;
    expect(container).toHaveStyle({
      justifyContent: 'flex-end',
      marginTop: 'var(--mantine-spacing-xl)',
    });

    const innerContainer = screen.getByText('Rows per page').parentElement;
    expect(innerContainer).toHaveStyle({
      flexDirection: 'row',
      gap: 'var(--mantine-spacing-md)',
      alignItems: 'center',
    });
  });
});
