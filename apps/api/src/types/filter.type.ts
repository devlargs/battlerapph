import { Field, InputType, Int } from '@nestjs/graphql';

// Legacy filter input
@InputType()
export class FilterInput {
  @Field(() => String, { nullable: true })
  searchText?: string;

  @Field(() => Int, { nullable: true })
  first?: number;

  @Field(() => Int, { nullable: true })
  last?: number;

  @Field(() => String, { nullable: true })
  queryField?: string;

  @Field(() => String, { nullable: true })
  after?: string;

  @Field(() => String, { nullable: true })
  before?: string;
}

@InputType()
export class StringFilterInput {
  @Field(() => String, { nullable: true })
  contains?: string;

  @Field(() => String, { nullable: true })
  notContains?: string;

  @Field(() => String, { nullable: true })
  startsWith?: string;

  @Field(() => String, { nullable: true })
  endsWith?: string;

  @Field(() => String, { nullable: true })
  equals?: string;
}

@InputType()
export class IntFilterInput {
  @Field(() => Int)
  equals: number;

  @Field(() => Int, { nullable: true })
  gt?: number;

  @Field(() => Int, { nullable: true })
  gte?: number;

  @Field(() => Int, { nullable: true })
  lt?: number;

  @Field(() => Int, { nullable: true })
  lte?: number;
}
