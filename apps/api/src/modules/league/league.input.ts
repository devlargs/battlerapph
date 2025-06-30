import { Field, InputType, Int } from '@nestjs/graphql';
import { IsOptional, IsUrl } from 'class-validator';
import { StringFilterInput } from 'src/types';
import { IsFacebookUrl } from 'src/validators/isFacebookUrl.validator';
import { IsInstagramUrl } from 'src/validators/isInstagramUrl.validator';
import { IsXUrl } from 'src/validators/isXUrl.validator';

@InputType()
export class CreateLeagueInput {
  @Field(() => String)
  name: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  imageSource: string;

  @IsOptional()
  @IsFacebookUrl()
  @Field(() => String, { nullable: true })
  facebook: string;

  @IsOptional()
  @IsInstagramUrl()
  @Field(() => String, { nullable: true })
  instagram: string;

  @IsOptional()
  @IsXUrl()
  @Field(() => String, { nullable: true })
  twitter: string;

  @IsOptional()
  @IsUrl({}, { message: 'Invalid Website URL' })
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
  image?: string;

  @Field(() => String, { nullable: true })
  imageBlurHash?: string;

  @Field(() => String, { nullable: true })
  imageSource?: string;

  @IsOptional()
  @IsFacebookUrl()
  @Field(() => String, { nullable: true })
  facebook?: string;

  @IsOptional()
  @IsInstagramUrl()
  @Field(() => String, { nullable: true })
  instagram?: string;

  @IsOptional()
  @IsXUrl()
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
}
