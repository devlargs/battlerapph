import { Field, ObjectType } from '@nestjs/graphql';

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
