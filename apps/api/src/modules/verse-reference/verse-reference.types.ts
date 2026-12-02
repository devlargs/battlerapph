import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class ReferenceLeaderboardEntry {
  @Field(() => Int)
  rank: number;

  @Field(() => Int)
  referenceCount: number;

  @Field(() => String)
  label: string;

  @Field(() => String, { nullable: true })
  subtitle?: string;

  @Field(() => String, { nullable: true })
  emceeId?: string;

  @Field(() => String, { nullable: true })
  emceeSlug?: string;

  @Field(() => String, { nullable: true })
  eventId?: string;

  @Field(() => String, { nullable: true })
  eventSlug?: string;

  @Field(() => String, { nullable: true })
  leagueId?: string;

  @Field(() => String, { nullable: true })
  leagueSlug?: string;

  @Field(() => String, { nullable: true })
  battleId?: string;

  @Field(() => String, { nullable: true })
  battleSlug?: string;

  @Field(() => Int, { nullable: true })
  lineId?: number;

  @Field(() => String, { nullable: true })
  lineUid?: string;

  @Field(() => Int, { nullable: true })
  lineTimestamp?: number;

  @Field(() => String, { nullable: true })
  verseGroupId?: string;
}

@ObjectType()
export class ReferenceLeaderboards {
  @Field(() => [ReferenceLeaderboardEntry])
  referencedEmcees: ReferenceLeaderboardEntry[];

  @Field(() => [ReferenceLeaderboardEntry])
  referencedEvents: ReferenceLeaderboardEntry[];

  @Field(() => [ReferenceLeaderboardEntry])
  referencedLeagues: ReferenceLeaderboardEntry[];

  @Field(() => [ReferenceLeaderboardEntry])
  referencedLines: ReferenceLeaderboardEntry[];

  @Field(() => [ReferenceLeaderboardEntry])
  referencedVerseGroups: ReferenceLeaderboardEntry[];

  @Field(() => [ReferenceLeaderboardEntry])
  parodiedLines: ReferenceLeaderboardEntry[];

  @Field(() => [ReferenceLeaderboardEntry])
  parodiedVerseGroups: ReferenceLeaderboardEntry[];
}
