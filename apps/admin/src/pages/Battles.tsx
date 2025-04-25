import { useGetAllEmceesQuery } from '@/graphql/generated/types';

export function Battles() {
  const { data } = useGetAllEmceesQuery({
    filterInput: {
      first: 0,
    },
  });

  console.log(data);

  return <div>Battles</div>;
}
