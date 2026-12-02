import { Field, InputType, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { StringFilterInput } from 'src/types';
import { IsValidEmail, IsValidPhone } from 'src/validators';

@InputType()
export class CreateLocationInput {
  @Field(() => String)
  @IsNotEmpty({ message: 'Location name is required' })
  @IsString({ message: 'Location name must be a string' })
  @MinLength(2, { message: 'Location name must be at least 2 characters long' })
  name: string;

  @Field(() => String)
  @IsNotEmpty({ message: 'Address is required' })
  @IsString({ message: 'Address must be a string' })
  @MinLength(5, { message: 'Address must be at least 5 characters long' })
  address: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString({ message: 'Image must be a string' })
  image: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString({ message: 'Image blur hash must be a string' })
  imageBlurHash: string;

  @Field(() => String)
  @IsNotEmpty({ message: 'Image source is required' })
  @IsString({ message: 'Image source must be a string' })
  imageSource: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString({ message: 'Created by must be a string' })
  createdBy: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsValidEmail({}, { message: 'Please provide a valid email address or N/A' })
  @IsString({ message: 'Email must be a string' })
  email: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsValidPhone(
    { minLength: 10 },
    { message: 'Please provide a valid phone number or N/A' },
  )
  @IsString({ message: 'Phone must be a string' })
  phone: string;

  @Field(() => String)
  @IsNotEmpty({ message: 'Google embed URL is required' })
  @IsString({ message: 'Google embed URL must be a string' })
  googleEmbedUrl: string;

  @Field(() => String)
  @IsNotEmpty({ message: 'Province is required' })
  @IsString({ message: 'Province must be a string' })
  province: string;

  @Field(() => Boolean, { nullable: true, defaultValue: false })
  isComplete?: boolean;
}

@InputType()
export class UpdateLocationInput {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString({ message: 'Location name must be a string' })
  @MinLength(2, { message: 'Location name must be at least 2 characters long' })
  name: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString({ message: 'Address must be a string' })
  @MinLength(5, { message: 'Address must be at least 5 characters long' })
  address: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString({ message: 'Image must be a string' })
  image: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString({ message: 'Image blur hash must be a string' })
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString({ message: 'Image source must be a string' })
  imageSource: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString({ message: 'Updated by must be a string' })
  updatedBy: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsValidEmail({}, { message: 'Please provide a valid email address or N/A' })
  @IsString({ message: 'Email must be a string' })
  email: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsValidPhone(
    { minLength: 10 },
    { message: 'Please provide a valid phone number or N/A' },
  )
  @IsString({ message: 'Phone must be a string' })
  phone: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString({ message: 'Google embed URL must be a string' })
  googleEmbedUrl: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString({ message: 'Province must be a string' })
  province: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString({ message: 'Region must be a string' })
  region: string;

  @Field(() => Boolean, { nullable: true })
  isComplete?: boolean;
}

@InputType()
export class LocationFilterInput {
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
