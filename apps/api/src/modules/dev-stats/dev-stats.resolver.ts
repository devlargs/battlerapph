import { Query, Resolver } from '@nestjs/graphql';
import { DevStats } from '../../types/dev-stats.type';
import { DevStatsService } from './dev-stats.service';

@Resolver(() => DevStats)
export class DevStatsResolver {
  constructor(private readonly devStatsService: DevStatsService) {}

  @Query(() => DevStats, { name: 'devStats' })
  async getDevStats(): Promise<DevStats> {
    return this.devStatsService.getDevStats();
  }
}
