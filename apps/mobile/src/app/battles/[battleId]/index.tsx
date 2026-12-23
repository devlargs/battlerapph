import { useLocalSearchParams } from 'expo-router';
import { BattleScreen } from '#/components/battle/BattleScreen';
import { firstParam, parseStartTime } from '#/lib/route-params';

export default function BattleRoute() {
  const params = useLocalSearchParams<{ battleId: string; t?: string }>();
  return <BattleScreen handle={firstParam(params.battleId)} watch={false} startTime={parseStartTime(params.t)} />;
}
