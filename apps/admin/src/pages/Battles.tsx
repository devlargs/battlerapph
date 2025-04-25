import { useGetAllBattlesQuery } from '@/graphql/types';

export function Battles() {
  const { data } = useGetAllBattlesQuery();

  console.log(data);

  return <div>Battles</div>;
}
