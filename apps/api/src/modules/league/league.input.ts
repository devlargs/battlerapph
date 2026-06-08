import { Field, InputType, Int } from '@nestjs/graphql';
import { IsArray, IsOptional } from 'class-validator';
import { StringFilterInput } from 'src/types';
import { IsValidSocialLink } from 'src/validators/isValidSocialLink.validator';
import { IsValidWebsite } from 'src/validators/isValidWebsite.validator';

@InputType()
export class CreateLeagueInput {
  @Field(() => String)
  name: string;

  @Field(() => String, { nullable: true })
  about?: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  imageSource: string;

  @IsOptional()
  @IsValidSocialLink('facebook')
  @Field(() => String, { nullable: true })
  facebook: string;

  @IsOptional()
  @IsValidSocialLink('instagram')
  @Field(() => String, { nullable: true })
  instagram: string;

  @IsOptional()
  @IsValidSocialLink('twitter')
  @Field(() => String, { nullable: true })
  twitter: string;

  @IsOptional()
  @IsValidWebsite()
  @Field(() => String, { nullable: true })
  website: string;

  @IsOptional()
  @IsArray()
  @Field(() => [String], { nullable: true })
  founder?: string[];

  @Field(() => String, { nullable: true })
  createdBy: string;

  @Field(() => Boolean, { nullable: true, defaultValue: false })
  isComplete?: boolean;
}

@InputType()
export class UpdateLeagueInput {
  @Field(() => String, { nullable: true })
  name: string;

  @Field(() => String, { nullable: true })
  about?: string;

  @Field(() => String, { nullable: true })
  image?: string;

  @Field(() => String, { nullable: true })
  imageBlurHash?: string;

  @Field(() => String, { nullable: true })
  imageSource?: string;

  @IsOptional()
  @IsValidSocialLink('facebook')
  @Field(() => String, { nullable: true })
  facebook?: string;

  @IsOptional()
  @IsValidSocialLink('instagram')
  @Field(() => String, { nullable: true })
  instagram?: string;

  @IsOptional()
  @IsValidSocialLink('twitter')
  @Field(() => String, { nullable: true })
  twitter?: string;

  @IsOptional()
  @IsValidWebsite()
  @Field(() => String, { nullable: true })
  website?: string;

  @IsOptional()
  @IsArray()
  @Field(() => [String], { nullable: true })
  founder?: string[];

  @Field(() => String, { nullable: true })
  updatedBy: string;

  @Field(() => Boolean, { nullable: true })
  isComplete?: boolean;
}

@InputType()
export class LeagueFilterInput {
  @Field(() => Int, { nullable: true })
  page?: number;

  @Field(() => Int, { nullable: true })
  limit?: number;

  @Field(() => StringFilterInput, { nullable: true })
  name?: StringFilterInput;

  @Field(() => String, { nullable: true })
  sortBy?: 'name' | 'createdAt';

  @Field(() => String, { nullable: true })
  sortOrder?: 'asc' | 'desc';

  @Field(() => Boolean, { nullable: true })
  isComplete?: boolean;
}
