import { Field, InputType, Int } from '@nestjs/graphql';

@InputType()
export class FilterInput {
  @Field(() => String, { nullable: true })
  searchText?: string;

  @Field(() => Int, { defaultValue: 1 })
  page: number;

  @Field(() => Int, { defaultValue: 10 })
  limit: number;

  @Field(() => String, { nullable: true })
  queryField?: string;
}
