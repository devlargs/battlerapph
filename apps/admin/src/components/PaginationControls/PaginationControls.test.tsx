import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test-utils';
import PaginationControls from './PaginationControls';

describe('PaginationControls', () => {
  it('shows the total number of matching results below the pages', () => {
    render(<PaginationControls total={22} value={1} onChange={vi.fn()} totalResults={1213} />);
    expect(screen.getByText('Total Results: 1,213')).toBeInTheDocument();
  });

  it('shows zero when nothing matches', () => {
    render(<PaginationControls total={0} value={1} onChange={vi.fn()} totalResults={0} />);
    expect(screen.getByText('Total Results: 0')).toBeInTheDocument();
  });
});
