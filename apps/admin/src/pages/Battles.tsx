import { useGetAllBattlesQuery } from '@/graphql/generated/types';

export function Battles() {
  const { data } = useGetAllBattlesQuery();

  console.log(data);

  return <div>Battles</div>;
}
