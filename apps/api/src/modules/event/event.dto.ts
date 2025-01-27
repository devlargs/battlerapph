import { Field, ObjectType } from '@nestjs/graphql';
// import { PageInfo } from 'src/types/page-info.type';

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
}

@ObjectType()
export class EventConnection {
  @Field(() => [EventEdge])
  edges: EventEdge[];

  @Field(() => PageInfo)
  pageInfo: PageInfo;
}

@ObjectType()
export class EventEdge {
  @Field(() => Event)
  node: Event;

  @Field(() => String)
  league: string;
}
