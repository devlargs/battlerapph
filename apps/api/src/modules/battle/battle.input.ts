import { Field, InputType } from '@nestjs/graphql';
import { BattleType } from './battle.enum';

@InputType()
export class CreateBattleInput {
  @Field(() => String)
  name: string;

  @Field(() => String, { nullable: true })
  createdBy: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  image_blur_hash: string;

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
  youtube_video_urls: string[];

  @Field(() => [String], { nullable: true })
  hashtags: string[];

  @Field(() => String, { nullable: true })
  verse: string;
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
  image_blur_hash: string;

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
  youtube_video_urls: string[];

  @Field(() => [String], { nullable: true })
  hashtags: string[];
}
