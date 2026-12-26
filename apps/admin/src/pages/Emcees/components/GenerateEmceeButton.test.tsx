import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useEmceesQuery } from '@/api/emcees';
import { generateEmceeDetails } from '@/api/generateEmcee';
import type { GeneratedField } from '@/lib/generatedEmcee';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import { fireEvent, render, screen, waitFor } from '@/test-utils';
import { showErrorToast } from '@/utils/showErrorToast';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { useGenerateEmcee } from '../store/useGenerateEmcee';
import { EmceesTable } from './EmceesTable';

vi.mock('@/api/emcees', () => ({
  useEmceesQuery: vi.fn(),
  useDeleteEmcee: () => ({ mutateAsync: vi.fn() }),
}));
vi.mock('@/api/generateEmcee', () => ({ generateEmceeDetails: vi.fn() }));
vi.mock('@/pages/Auth/store/useLogin', () => ({ useCurrentUserRole: vi.fn() }));
vi.mock('@/utils/showErrorToast', () => ({ showErrorToast: vi.fn() }));
vi.mock('@/utils/showInfoToast', () => ({ showInfoToast: vi.fn() }));
vi.mock('@/utils/showSuccessToast', () => ({ showSuccessToast: vi.fn() }));

const showEmcees = (extra: object = {}) => {
  vi.mocked(useEmceesQuery).mockReturnValue({
    data: {
      items: ['Lucas', 'Siege'].map((alias) => ({
        id: alias,
        alias,
        accolades: [],
        otherAliases: [],
        ...extra,
      })),
      pageInfo: { totalPages: 1, totalCount: 2 },
    },
  } as unknown as ReturnType<typeof useEmceesQuery>);
  return render(<EmceesTable />);
};
const buttons = () => screen.queryAllByRole('button', { name: 'Generate Details' });

describe('Generate Details', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useGenerateEmcee.setState({ queue: [] });
    vi.mocked(useCurrentUserRole).mockReturnValue('superadmin');
  });

  it('is only for superadmins', () => {
    vi.mocked(useCurrentUserRole).mockReturnValue('admin');
    showEmcees();
    expect(buttons()).toHaveLength(0);
  });

  it('is disabled when no detail is missing', () => {
    const value = 'x';
    showEmcees({
      firstName: value,
      lastName: value,
      shortDescription: value,
      longDescription: value,
      facebook: value,
      instagram: value,
      spotify: value,
      twitter: value,
      youtube: value,
    });
    expect(buttons()[0]).toBeDisabled();
    expect(buttons()[0]).toHaveAttribute('title', 'Every detail is already filled in');
  });

  it('generates one emcee at a time and goes on after a failure', async () => {
    let failFirst = (_error: Error) => {};
    vi.mocked(generateEmceeDetails)
      .mockReturnValueOnce(
        new Promise<GeneratedField[]>((_resolve, reject) => {
          failFirst = reject;
        })
      )
      .mockResolvedValueOnce(['firstName', 'youtube']);
    showEmcees();
    const [lucas, siege] = buttons();
    fireEvent.click(lucas);
    fireEvent.click(siege);

    expect(screen.getByRole('button', { name: 'Generating details' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Queued' })).toBeDisabled();
    expect(generateEmceeDetails).toHaveBeenCalledTimes(1);

    failFirst(new Error('Claude: Not logged in'));
    await waitFor(() => expect(buttons()).toHaveLength(2));
    expect(showErrorToast).toHaveBeenCalledWith('Lucas: Claude: Not logged in');
    expect(generateEmceeDetails).toHaveBeenLastCalledWith('Siege');
    expect(showSuccessToast).toHaveBeenCalledWith('Siege: added First Name, YouTube');
  });

  it('says so when nothing certain was found', async () => {
    vi.mocked(generateEmceeDetails).mockResolvedValue([]);
    showEmcees();
    fireEvent.click(buttons()[0]);
    await waitFor(() =>
      expect(showInfoToast).toHaveBeenCalledWith('Lucas: nothing certain enough was found')
    );
  });
});
