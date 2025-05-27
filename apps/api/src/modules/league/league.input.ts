import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class CreateLeagueInput {
  @Field(() => String)
  name: string;

  @Field(() => String, { nullable: true })
  facebook: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  imageSource: string;

  @Field(() => String, { nullable: true })
  instagram: string;

  @Field(() => String, { nullable: true })
  twitter: string;

  @Field(() => String, { nullable: true })
  website: string;

  @Field(() => String, { nullable: true })
  createdBy: string;
}

@InputType()
export class UpdateLeagueInput {
  @Field(() => String, { nullable: true })
  name: string;

  @Field(() => String, { nullable: true })
  facebook?: string;

  @Field(() => String, { nullable: true })
  image?: string;

  @Field(() => String, { nullable: true })
  imageBlurHash?: string;

  @Field(() => String, { nullable: true })
  imageSource?: string;

  @Field(() => String, { nullable: true })
  instagram?: string;

  @Field(() => String, { nullable: true })
  twitter?: string;

  @Field(() => String, { nullable: true })
  website?: string;

  @Field(() => String, { nullable: true })
  updatedBy: string;
}
