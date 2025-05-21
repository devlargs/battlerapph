import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class ImageCount {
  @Field(() => Int)
  s3: number;

  @Field(() => Int)
  mongodb: number;

  @Field(() => Boolean)
  tally: boolean;
}

@ObjectType()
export class CollectionStats {
  @Field(() => ImageCount)
  imagesCount: ImageCount;

  @Field(() => Int)
  collectionCount: number;
}

@ObjectType()
export class DevStats {
  @Field(() => CollectionStats)
  emcees: CollectionStats;

  @Field(() => CollectionStats)
  locations: CollectionStats;

  @Field(() => CollectionStats)
  events: CollectionStats;

  @Field(() => CollectionStats)
  users: CollectionStats;

  @Field(() => CollectionStats)
  leagues: CollectionStats;

  @Field(() => CollectionStats)
  battles: CollectionStats;

  @Field(() => CollectionStats)
  verses: CollectionStats;
}
