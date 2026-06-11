import { Field, Int, ObjectType } from '@nestjs/graphql';
import { VerseReferenceKind, VerseReferenceScope } from './battle.enum';

@ObjectType()
export class VerseLine {
  @Field(() => Int)
  id: number;

  @Field(() => String, { nullable: true })
  uid?: string;

  @Field(() => Int)
  timestamp: number;

  @Field(() => Int, { nullable: true })
  roundNumber?: number | null;

  @Field(() => String)
  speaker: string;

  @Field(() => String)
  text: string;
}

@ObjectType()
export class RhymeSyllable {
  @Field(() => String)
  word: string;

  @Field(() => String)
  color: string;

  @Field(() => Int)
  start: number;

  @Field(() => Int)
  end: number;
}

@ObjectType()
export class LineRhymeTag {
  @Field(() => String)
  id: string;

  @Field(() => Int)
  lineId: number;

  @Field(() => [RhymeSyllable])
  syllables: RhymeSyllable[];
}

@ObjectType()
export class VerseGroup {
  @Field(() => String)
  id: string;

  @Field(() => String, { nullable: true })
  battleId?: string;

  @Field(() => String, { nullable: true })
  battleName?: string;

  @Field(() => Int)
  roundNumber: number;

  @Field(() => String)
  speaker: string;

  @Field(() => Int)
  startLineId: number;

  @Field(() => Int)
  endLineId: number;

  @Field(() => String, { nullable: true })
  startLineUid?: string;

  @Field(() => String, { nullable: true })
  endLineUid?: string;

  @Field(() => String, { nullable: true })
  label?: string;

  @Field(() => String, { nullable: true })
  explanation?: string;

  @Field(() => [String])
  techniques: string[];
}

@ObjectType()
export class VerseReference {
  @Field(() => String)
  id: string;

  @Field(() => VerseReferenceScope)
  scope: VerseReferenceScope;

  @Field(() => VerseReferenceKind)
  kind: VerseReferenceKind;

  @Field(() => Int, { nullable: true })
  lineId?: number;

  @Field(() => String, { nullable: true })
  lineUid?: string;

  @Field(() => String, { nullable: true })
  verseGroupId?: string;

  @Field(() => Int, { nullable: true })
  start?: number;

  @Field(() => Int, { nullable: true })
  end?: number;

  @Field(() => Int, { nullable: true })
  targetLineId?: number;

  @Field(() => String, { nullable: true })
  targetLineUid?: string;

  @Field(() => String, { nullable: true })
  targetVerseGroupId?: string;

  @Field(() => String, { nullable: true })
  targetEmceeId?: string;

  @Field(() => String, { nullable: true })
  targetLeagueId?: string;

  @Field(() => String, { nullable: true })
  targetBattleId?: string;

  @Field(() => String, { nullable: true })
  targetBattleSlug?: string;

  @Field(() => String, { nullable: true })
  linkBattleId?: string;

  @Field(() => Int, { nullable: true })
  targetTimestamp?: number;

  @Field(() => String, { nullable: true })
  targetLineText?: string;

  @Field(() => String, { nullable: true })
  linkBattleName?: string;

  @Field(() => String, { nullable: true })
  targetEventId?: string;

  @Field(() => String, { nullable: true })
  externalLabel?: string;

  @Field(() => String, { nullable: true })
  externalUrl?: string;
}

@ObjectType()
export class JudgeRef {
  @Field(() => String)
  id: string;

  @Field(() => String)
  alias: string;
}

@ObjectType()
export class JudgingEntry {
  @Field(() => JudgeRef)
  judge: JudgeRef;

  @Field(() => String)
  content: string;

  @Field(() => [String])
  votedFor: string[];
}
