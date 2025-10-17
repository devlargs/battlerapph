import { Field, InputType, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, IsUrl } from 'class-validator';
import { StringFilterInput } from 'src/types';
import { IsValidSocialLink } from 'src/validators/isValidSocialLink.validator';

@InputType()
export class CreateFounderInput {
  @IsNotEmpty({ message: 'Name is required' })
  @Field(() => String)
  name: string;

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
  @IsValidSocialLink('twitter')
  @Field(() => String, { nullable: true })
  twitter?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Invalid Website URL' })
  @Field(() => String, { nullable: true })
  website?: string;

  @Field(() => String, { nullable: true })
  createdBy: string;
}

@InputType()
export class UpdateFounderInput {
  @IsOptional()
  @Field(() => String, { nullable: true })
  name?: string;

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
  @IsValidSocialLink('twitter')
  @Field(() => String, { nullable: true })
  twitter?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Invalid Website URL' })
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
  name?: StringFilterInput;

  @Field(() => String, { nullable: true })
  sortBy?: 'name' | 'createdAt';

  @Field(() => String, { nullable: true })
  sortOrder?: 'asc' | 'desc';
}
