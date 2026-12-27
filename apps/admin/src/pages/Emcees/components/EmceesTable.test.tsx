import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useEmceesQuery } from '@/api/emcees';
import { render, screen } from '@/test-utils';
import { EmceesTable } from './EmceesTable';

vi.mock('@/api/emcees', () => ({
  useEmceesQuery: vi.fn(),
  useDeleteEmcee: () => ({ mutateAsync: vi.fn() }),
}));

const STORED = 'https://project.supabase.co/storage/v1/object/public/images/emcee/abra.webp';
const SOURCE = 'https://www.fliptop.com.ph/storage/emcees/abra.jpg';

const showEmcee = (pictures: { image: string | null; imageSource: string | null }) => {
  vi.mocked(useEmceesQuery).mockReturnValue({
    data: {
      items: [
        {
          id: 'emcee_1',
          alias: 'Abra',
          accolades: [],
          otherAliases: [],
          battleCount: 17,
          totalViews: 4321321,
          wins: 31,
          losses: 9,
          ...pictures,
        },
      ],
      pageInfo: { totalPages: 1, totalCount: 1 },
    },
    isLoading: false,
    isFetching: false,
  } as unknown as ReturnType<typeof useEmceesQuery>);
  render(<EmceesTable />);
};

describe('EmceesTable picture', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the picture at the source link when none is stored', () => {
    showEmcee({ image: null, imageSource: SOURCE });
    expect(screen.getByRole('img')).toHaveAttribute('src', SOURCE);
  });

  it('prefers the stored picture', () => {
    showEmcee({ image: STORED, imageSource: SOURCE });
    expect(screen.getByRole('img')).toHaveAttribute('src', STORED);
  });

  it('leaves the cell empty when the emcee has neither', () => {
    showEmcee({ image: null, imageSource: null });
    expect(screen.getByText('Abra')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});

describe('EmceesTable views', () => {
  it('shows the total views shortened', () => {
    showEmcee({ image: null, imageSource: null });
    expect(screen.getByRole('columnheader', { name: /^Views/ })).toBeInTheDocument();
    expect(screen.getByText('4.3m')).toBeInTheDocument();
  });
});

describe('EmceesTable record', () => {
  it('shows wins and losses as plain numbers', () => {
    showEmcee({ image: null, imageSource: null });
    expect(screen.getByText('31-9')).toBeInTheDocument();
  });
});
