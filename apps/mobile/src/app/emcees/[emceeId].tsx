import { useLocalSearchParams } from 'expo-router';
import { emceeBattlesQueryOptions, emceeDetailQueryOptions } from '@battlerapph/data';
import { EmceeProfile } from '#/components/EmceeProfile';
import { QueryScreen } from '#/components/QueryScreen';
import { useAppQuery } from '#/data/use-app-query';
import { firstParam } from '#/lib/route-params';

export default function EmceeScreen() {
  const handle = firstParam(useLocalSearchParams<{ emceeId: string }>().emceeId);
  const emcee = useAppQuery(emceeDetailQueryOptions(handle));
  const battles = useAppQuery({
    ...emceeBattlesQueryOptions(emcee.data?._id),
    enabled: Boolean(emcee.data?._id),
  });

  return (
    <QueryScreen query={emcee}>
      {(data) => (
        <EmceeProfile emcee={data} battles={battles.data ?? []} battlesLoading={battles.isPending} />
      )}
    </QueryScreen>
  );
}
