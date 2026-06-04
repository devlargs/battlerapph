import { Field, InputType, Int } from '@nestjs/graphql';
import { IsOptional } from 'class-validator';
import { StringFilterInput } from 'src/types';
import { IsValidSocialLink } from 'src/validators/isValidSocialLink.validator';

@InputType()
export class HometownInput {
  @Field(() => String, { nullable: true })
  city?: string;

  @Field(() => String)
  province: string;
}

@InputType()
export class CreateEmceeInput {
  @Field(() => [String], { defaultValue: [] })
  accolades: string[];

  @Field(() => String)
  alias: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  firstName: string;

  @Field(() => String, { nullable: true })
  lastName: string;

  @Field(() => String, { nullable: true })
  longDescription: string;

  @Field(() => [String], { defaultValue: [] })
  otherAliases: string[];

  @Field(() => [String], { nullable: true })
  reppin?: string[];

  @Field(() => [String], { nullable: true })
  techniques?: string[];

  @Field(() => String, { nullable: true })
  shortDescription?: string;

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
  @IsValidSocialLink('youtube')
  @Field(() => String, { nullable: true })
  youtube: string;

  @IsOptional()
  @IsValidSocialLink('spotify')
  @Field(() => String, { nullable: true })
  spotify: string;

  @Field(() => [HometownInput], { nullable: true })
  hometown?: HometownInput[];

  @Field(() => String, { nullable: true })
  createdBy?: string;

  @Field(() => String, { nullable: true })
  imageSource?: string;

  @Field(() => Boolean, { nullable: true, defaultValue: false })
  isComplete?: boolean;
}

@InputType()
export class UpdateEmceeInput {
  @Field(() => [String], { nullable: true })
  accolades?: string[];

  @Field(() => String, { nullable: true })
  alias: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  imageSource: string;

  @Field(() => String, { nullable: true })
  firstName: string;

  @Field(() => String, { nullable: true })
  lastName: string;

  @Field(() => String, { nullable: true })
  longDescription: string;

  @Field(() => [String], { nullable: true })
  otherAliases: string[];

  @Field(() => [String], { nullable: true })
  reppin?: string[];

  @Field(() => [String], { nullable: true })
  techniques?: string[];

  @Field(() => String, { nullable: true })
  shortDescription: string;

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
  @IsValidSocialLink('youtube')
  @Field(() => String, { nullable: true })
  youtube?: string;

  @IsOptional()
  @IsValidSocialLink('spotify')
  @Field(() => String, { nullable: true })
  spotify?: string;

  @Field(() => [HometownInput], { nullable: true })
  hometown?: HometownInput[];

  @Field(() => String, { nullable: true })
  updatedBy: string;

  @Field(() => Boolean, { nullable: true })
  isComplete?: boolean;
}

@InputType()
export class EmceeFilterInput {
  @Field(() => Int, { nullable: true })
  page?: number;

  @Field(() => Int, { nullable: true })
  limit?: number;

  @Field(() => StringFilterInput, { nullable: true })
  alias?: StringFilterInput;

  @Field(() => String, { nullable: true })
  sortBy?: 'alias' | 'createdAt' | 'firstName' | 'lastName';

  @Field(() => String, { nullable: true })
  sortOrder?: 'asc' | 'desc';

  @Field(() => Boolean, { nullable: true })
  isComplete?: boolean;
}
