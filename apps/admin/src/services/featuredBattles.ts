import { useMutation, useQuery } from '@tanstack/react-query';
import { fetchGraphQL } from '@/utils/graphqlRequestClient';

export type FeaturedBattleRecord = {
  _id: string;
  monthYear: string;
  createdAt: string;
  updatedAt: string;
  battle: {
    _id: string;
    name: string;
    slug?: string | null;
    event: {
      _id: string;
      name: string;
      league?: { _id: string; name: string } | null;
    };
  };
};

const GET_FEATURED_BATTLES = `
  query getFeaturedBattles {
    featuredBattles {
      _id
      monthYear
      createdAt
      updatedAt
      battle {
        _id
        name
        slug
        event {
          _id
          name
          league {
            _id
            name
          }
        }
      }
    }
  }
`;

const SET_FEATURED_BATTLE = `
  mutation setFeaturedBattle($input: SetFeaturedBattleInput!) {
    setFeaturedBattle(input: $input) {
      _id
      monthYear
      battle {
        _id
        name
      }
    }
  }
`;

const DELETE_FEATURED_BATTLE = `
  mutation deleteFeaturedBattle($id: String!) {
    deleteFeaturedBattle(id: $id)
  }
`;

export function currentMonthYear(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${now.getFullYear()}-${month}`;
}

export function formatMonthYearLabel(monthYear: string): string {
  const [year, month] = monthYear.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(date.getTime())) return monthYear;
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

async function fetchFeaturedBattles(): Promise<FeaturedBattleRecord[]> {
  const data = await fetchGraphQL<
    { featuredBattles: FeaturedBattleRecord[] },
    Record<string, never>
  >(GET_FEATURED_BATTLES)();
  return data.featuredBattles ?? [];
}

export function useFeaturedBattles() {
  return useQuery({
    queryKey: ['featuredBattles'],
    queryFn: fetchFeaturedBattles,
  });
}

export function useSetFeaturedBattle() {
  return useMutation({
    mutationKey: ['setFeaturedBattle'],
    mutationFn: async (input: { monthYear: string; battleId: string }) => {
      await fetchGraphQL<
        { setFeaturedBattle: { _id: string } },
        { input: { monthYear: string; battleId: string } }
      >(SET_FEATURED_BATTLE, { input })();
    },
  });
}

export function useDeleteFeaturedBattle() {
  return useMutation({
    mutationKey: ['deleteFeaturedBattle'],
    mutationFn: async (id: string) => {
      await fetchGraphQL<{ deleteFeaturedBattle: boolean }, { id: string }>(
        DELETE_FEATURED_BATTLE,
        { id },
      )();
    },
  });
}
