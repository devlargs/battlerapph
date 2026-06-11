import { Args, Int, Query, Resolver } from '@nestjs/graphql';
import { ReferenceLeaderboards } from './verse-reference.types';
import { VerseReferenceService } from './verse-reference.service';

@Resolver()
export class VerseReferenceResolver {
  constructor(private readonly verseReferenceService: VerseReferenceService) {}

  @Query(() => ReferenceLeaderboards)
  referenceLeaderboards(
    @Args('limit', { type: () => Int, nullable: true }) limit?: number,
  ) {
    return this.verseReferenceService.getLeaderboards(limit ?? 20);
  }
}
