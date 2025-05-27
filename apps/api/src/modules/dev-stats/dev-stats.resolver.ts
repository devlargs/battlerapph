import { Args, Query, Resolver } from '@nestjs/graphql';
import { DevStats } from '../../types/dev-stats.type';
import { CollectionType, DevStatsService } from './dev-stats.service';

@Resolver(() => DevStats)
export class DevStatsResolver {
  constructor(private readonly devStatsService: DevStatsService) {}

  @Query(() => DevStats, { name: 'devStats' })
  async getDevStats(
    @Args('collections', { type: () => [String], nullable: true })
    collections?: CollectionType[],
  ): Promise<Partial<DevStats>> {
    return this.devStatsService.getDevStats(collections);
  }
}
