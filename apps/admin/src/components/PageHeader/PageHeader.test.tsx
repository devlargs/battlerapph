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
});
