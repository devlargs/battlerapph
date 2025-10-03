import { Field, InputType, Int } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

@InputType()
export class CreateContactInput {
  @IsNotEmpty({ message: 'First name is required' })
  @Field(() => String)
  firstName: string;

  @IsNotEmpty({ message: 'Last name is required' })
  @Field(() => String)
  lastName: string;

  @IsEmail({}, { message: 'Email address is not valid' })
  @IsNotEmpty({ message: 'Email address is required' })
  @Field(() => String)
  emailAddress: string;

  @IsNotEmpty({ message: 'Concern is required' })
  @Field(() => String)
  concern: string;

  @IsNotEmpty({ message: 'Captcha token is required' })
  @IsString({ message: 'Captcha token must be a string' })
  @Field(() => String)
  captchaToken: string;

  @IsOptional()
  @Field(() => String, { nullable: true })
  createdBy?: string;
}

@InputType()
export class ContactFilterInput {
  @Field(() => Int, { nullable: true })
  page?: number;

  @Field(() => Int, { nullable: true })
  limit?: number;

  @Field(() => String, { nullable: true })
  sortBy?: 'firstName' | 'lastName' | 'emailAddress' | 'createdAt';

  @Field(() => String, { nullable: true })
  sortOrder?: 'asc' | 'desc';

  @Field(() => Boolean, { nullable: true })
  archived?: boolean;
}
