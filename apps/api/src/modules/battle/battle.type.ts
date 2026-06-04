import { Field, Int, ObjectType } from '@nestjs/graphql';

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

  @Field(() => Int)
  roundNumber: number;

  @Field(() => String)
  speaker: string;

  @Field(() => Int)
  startLineId: number;

  @Field(() => Int)
  endLineId: number;

  @Field(() => String, { nullable: true })
  label?: string;

  @Field(() => String, { nullable: true })
  explanation?: string;

  @Field(() => [String])
  techniques: string[];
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
