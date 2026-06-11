import { Field, InputType, Int } from '@nestjs/graphql';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { StringFilterInput } from 'src/types/filter.type';
import {
  BattleType,
  VerseReferenceKind,
  VerseReferenceScope,
  VerseStatus,
} from './battle.enum';

@InputType()
export class CreateBattleInput {
  @Field(() => String)
  name: string;

  @Field(() => String, { nullable: true })
  createdBy: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => BattleType)
  type: BattleType;

  @Field(() => Boolean, { nullable: true })
  promo: boolean;

  @Field(() => String)
  event: string;

  @Field(() => [String])
  emcees: string[];

  @Field(() => [String], { nullable: true })
  winners: string[];

  @Field(() => [String])
  youtubeVideoUrls: string[];

  @Field(() => [String], { nullable: true })
  hashtags: string[];

  @Field(() => Boolean, { nullable: true, defaultValue: false })
  isComplete?: boolean;

  @Field(() => Boolean, { nullable: true, defaultValue: false })
  verseIsComplete?: boolean;
}

@InputType()
export class UpdateBattleInput {
  @Field({ nullable: true })
  name: string;

  @Field(() => String, { nullable: true })
  updatedBy: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => BattleType, { nullable: true })
  type: BattleType;

  @Field(() => Boolean, { nullable: true })
  promo: boolean;

  @Field(() => String, { nullable: true })
  event: string;

  @Field(() => [String], { nullable: true })
  emcees: string[];

  @Field(() => [String], { nullable: true })
  winners: string[];

  @Field(() => [String], { nullable: true })
  youtubeVideoUrls: string[];

  @Field(() => [String], { nullable: true })
  hashtags: string[];

  @Field(() => Boolean, { nullable: true })
  isComplete?: boolean;

  @Field(() => Boolean, { nullable: true })
  verseIsComplete?: boolean;
}

@InputType()
export class BattleFilterInput {
  @Field(() => Int, { nullable: true })
  page?: number;

  @Field(() => Int, { nullable: true })
  limit?: number;

  @Field(() => StringFilterInput, { nullable: true })
  name?: StringFilterInput;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Matches(/^leg_/, { message: 'League ID must start with "leg_"' })
  league?: string;

  @Field(() => String, { nullable: true })
  verseSearch?: string; // Text search in verses

  @Field(() => VerseStatus, { nullable: true })
  @IsOptional()
  status?: VerseStatus;

  @Field(() => Boolean, { nullable: true })
  @IsOptional()
  isComplete?: boolean;

  @Field(() => Boolean, { nullable: true })
  @IsOptional()
  verseIsComplete?: boolean;

  @Field(() => String, { nullable: true })
  sortBy?: 'name' | 'createdAt' | 'relevance' | 'updatedAt';

  @Field(() => String, { nullable: true })
  sortOrder?: 'asc' | 'desc';
}

@InputType()
export class GenerateVerseInput {
  @Field(() => String)
  battleId: string;
}

@InputType()
export class UpdateBattleJudgeInput {
  @Field(() => String, { nullable: true })
  judgeId?: string;

  @Field(() => String)
  alias: string;

  @Field(() => String)
  content: string;

  @Field(() => [String])
  votedFor: string[];
}

@InputType()
export class UpdateBattleJudgesInput {
  @Field(() => String)
  battleId: string;

  @Field(() => [UpdateBattleJudgeInput])
  judging: UpdateBattleJudgeInput[];
}

@InputType()
export class RecentBattlesWithVersesInput {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @Matches(/^leg_/, { message: 'League ID must start with "leg_"' })
  league?: string;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}

@InputType()
export class UpdateYoutubeViewsInput {
  @Field(() => String)
  @IsNotEmpty()
  battleSlug: string;
}

@InputType()
export class VerseLineInput {
  @Field(() => Int)
  @IsInt()
  id: number;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty()
  uid?: string;

  @Field(() => Int)
  @IsInt()
  @Min(0)
  timestamp: number;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(1)
  roundNumber?: number | null;

  @Field(() => String)
  @IsNotEmpty()
  speaker: string;

  @Field(() => String)
  @IsNotEmpty()
  text: string;
}

export const RHYME_TAG_COLORS = [
  'red',
  'blue',
  'green',
  'purple',
  'cyan',
  'orange',
  'pink',
] as const;

export type RhymeTagColor = (typeof RHYME_TAG_COLORS)[number];

@InputType()
export class RhymeSyllableInput {
  @Field(() => String)
  @IsNotEmpty()
  word: string;

  @Field(() => String)
  @IsNotEmpty()
  color: string;

  @Field(() => Int)
  @IsInt()
  @Min(0)
  start: number;

  @Field(() => Int)
  @IsInt()
  @Min(0)
  end: number;
}

@InputType()
export class LineRhymeTagInput {
  @Field(() => String)
  @IsNotEmpty()
  id: string;

  @Field(() => Int)
  @IsInt()
  @Min(0)
  lineId: number;

  @Field(() => [RhymeSyllableInput])
  syllables: RhymeSyllableInput[];
}

@InputType()
export class VerseGroupInput {
  @Field(() => String)
  @IsNotEmpty()
  id: string;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  roundNumber: number;

  @Field(() => String)
  @IsNotEmpty()
  speaker: string;

  @Field(() => Int)
  @IsInt()
  @Min(0)
  startLineId: number;

  @Field(() => Int)
  @IsInt()
  @Min(0)
  endLineId: number;

  @Field(() => String, { nullable: true })
  @IsOptional()
  startLineUid?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  endLineUid?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  label?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  explanation?: string;

  @Field(() => [String])
  techniques: string[];
}

@InputType()
export class VerseReferenceInput {
  @Field(() => String)
  @IsNotEmpty()
  id: string;

  @Field(() => VerseReferenceScope)
  scope: VerseReferenceScope;

  @Field(() => VerseReferenceKind)
  kind: VerseReferenceKind;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  lineId?: number;

  @Field(() => String, { nullable: true })
  @IsOptional()
  lineUid?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty()
  verseGroupId?: string;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  start?: number;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  end?: number;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  targetLineId?: number;

  @Field(() => String, { nullable: true })
  @IsOptional()
  targetLineUid?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty()
  targetVerseGroupId?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty()
  targetEmceeId?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty()
  targetLeagueId?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty()
  targetBattleId?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty()
  targetEventId?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  externalLabel?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  externalUrl?: string;
}
