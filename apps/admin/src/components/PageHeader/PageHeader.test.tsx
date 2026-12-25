import '@testing-library/jest-dom';

import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { PageHeader } from './PageHeader';

describe('PageHeader', () => {
  const mockTitle = 'Test Page';
  const mockOnAdd = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderWithProvider = (component: React.ReactNode) => {
    return render(<MantineProvider>{component}</MantineProvider>);
  };

  it('renders the title correctly', () => {
    renderWithProvider(<PageHeader title={mockTitle} onAdd={mockOnAdd} />);
    expect(screen.getByText(mockTitle)).toBeInTheDocument();
  });

  it('renders the Add button', () => {
    renderWithProvider(<PageHeader title={mockTitle} onAdd={mockOnAdd} />);
    expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument();
  });

  it('calls onAdd when the Add button is clicked', () => {
    renderWithProvider(<PageHeader title={mockTitle} onAdd={mockOnAdd} />);
    const addButton = screen.getByRole('button', { name: /add/i });
    fireEvent.click(addButton);
    expect(mockOnAdd).toHaveBeenCalledTimes(1);
  });

  it('hides Advanced filters when the page has no toggles', () => {
    renderWithProvider(<PageHeader title={mockTitle} />);
    expect(screen.queryByRole('button', { name: /advanced filters/i })).not.toBeInTheDocument();
  });

  it('shows the toggles in the Advanced filters panel and counts the ones that are on', async () => {
    const onChange = vi.fn();
    renderWithProvider(
      <PageHeader
        title={mockTitle}
        advancedFilters={[
          { key: 'a', label: 'No picture', description: 'd', checked: true, onChange: vi.fn() },
          { key: 'b', label: 'Most battles', description: 'd', checked: false, onChange },
        ]}
      />
    );
    expect(screen.queryByLabelText(/Most battles/)).not.toBeInTheDocument();
    expect(screen.getByLabelText('1 on')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /advanced filters/i }));
    // jsdom has no layout, so the opened panel stays `display: none`: find by label, not role.
    expect(await screen.findByLabelText(/No picture/)).toBeChecked();
    fireEvent.click(screen.getByLabelText(/Most battles/));
    expect(onChange).toHaveBeenCalledWith(true);
  });
});
