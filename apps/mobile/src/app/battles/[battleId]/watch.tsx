import { useLocalSearchParams } from 'expo-router';
import { BattleScreen } from '#/components/battle/BattleScreen';
import { firstParam, parseStartTime } from '#/lib/route-params';

export default function BattleWatchRoute() {
  const params = useLocalSearchParams<{ battleId: string; t?: string }>();
  return <BattleScreen handle={firstParam(params.battleId)} watch startTime={parseStartTime(params.t)} />;
}
