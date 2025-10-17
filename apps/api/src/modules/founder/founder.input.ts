import { Field, InputType, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional } from 'class-validator';
import { StringFilterInput } from 'src/types';
import { IsValidSocialLink } from 'src/validators/isValidSocialLink.validator';
import { IsValidWebsite } from 'src/validators/isValidWebsite.validator';

@InputType()
export class CreateFounderInput {
  @IsNotEmpty({ message: 'Alias is required' })
  @Field(() => String)
  alias: string;

  @IsOptional()
  @Field(() => String, { nullable: true })
  firstName?: string;

  @IsOptional()
  @Field(() => String, { nullable: true })
  lastName?: string;

  @IsOptional()
  @Field(() => String, { nullable: true })
  image?: string;

  @IsOptional()
  @Field(() => String, { nullable: true })
  imageSource?: string;

  @IsOptional()
  @Field(() => String, { nullable: true })
  imageBlurHash?: string;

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

  @Field(() => String, { nullable: true })
  createdBy: string;
}

@InputType()
export class UpdateFounderInput {
  @IsOptional()
  @Field(() => String, { nullable: true })
  alias?: string;

  @IsOptional()
  @Field(() => String, { nullable: true })
  firstName?: string;

  @IsOptional()
  @Field(() => String, { nullable: true })
  lastName?: string;

  @IsOptional()
  @Field(() => String, { nullable: true })
  image?: string;

  @IsOptional()
  @Field(() => String, { nullable: true })
  imageSource?: string;

  @IsOptional()
  @Field(() => String, { nullable: true })
  imageBlurHash?: string;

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

  @Field(() => String, { nullable: true })
  updatedBy: string;
}

@InputType()
export class FounderFilterInput {
  @Field(() => Int, { nullable: true })
  page?: number;

  @Field(() => Int, { nullable: true })
  limit?: number;

  @Field(() => StringFilterInput, { nullable: true })
  alias?: StringFilterInput;

  @Field(() => String, { nullable: true })
  sortBy?: 'alias' | 'createdAt';

  @Field(() => String, { nullable: true })
  sortOrder?: 'asc' | 'desc';
}
