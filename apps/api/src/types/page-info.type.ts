import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class PageInfo {
  @Field()
  hasNextPage: boolean;

  @Field()
  hasPreviousPage: boolean;

  @Field({ nullable: true })
  startCursor?: string;

  @Field({ nullable: true })
  endCursor?: string;

  @Field({ nullable: true })
  totalPages?: number;

  @Field({ nullable: true })
  totalCount?: number;

  @Field({ nullable: true })
  currentPage?: number;
}
