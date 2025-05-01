import '@testing-library/jest-dom';

import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PageHeader } from './PageHeader';

describe('PageHeader', () => {
  const mockTitle = 'Test Page';
  const mockOnAdd = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the title correctly', () => {
    render(<PageHeader title={mockTitle} onAdd={mockOnAdd} />);
    expect(screen.getByText(mockTitle)).toBeInTheDocument();
  });

  it('renders the Add button', () => {
    render(<PageHeader title={mockTitle} onAdd={mockOnAdd} />);
    expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument();
  });

  it('calls onAdd when the Add button is clicked', () => {
    render(<PageHeader title={mockTitle} onAdd={mockOnAdd} />);
    const addButton = screen.getByRole('button', { name: /add/i });
    fireEvent.click(addButton);
    expect(mockOnAdd).toHaveBeenCalledTimes(1);
  });

  it('renders with correct layout structure', () => {
    const { container } = render(<PageHeader title={mockTitle} onAdd={mockOnAdd} />);
    const flexContainer = container.firstChild;
    expect(flexContainer).toHaveClass('mantine-Flex-root');
  });
});
