import { Args, Int, Query, Resolver } from '@nestjs/graphql';
import { VerseGroup } from '../battle/battle.type';
import { VerseGroupService } from './verse-group.service';

@Resolver()
export class VerseGroupResolver {
  constructor(private verseGroupService: VerseGroupService) {}

  @Query(() => [VerseGroup])
  searchVerseGroups(
    @Args('query', { type: () => String, nullable: true }) query?: string,
    @Args('battleId', { type: () => String, nullable: true }) battleId?: string,
    @Args('limit', { type: () => Int, nullable: true }) limit?: number,
  ) {
    return this.verseGroupService.search(query, battleId, limit ?? 20);
  }
}
