import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsOptional, Length, Validate } from 'class-validator';
import { Match } from 'src/validators/match.validator';

@InputType()
export class CreateUserInput {
  @IsEmail({}, { message: 'Email Address is not valid' })
  @Field(() => String)
  emailAddress: string;

  @Length(8, 32, { message: 'Password must be between 8 and 32 characters' })
  @Field(() => String)
  password: string;

  @Validate(Match, ['password'], {
    message: 'Passwords do not match',
  })
  @Field(() => String)
  confirmPassword: string;

  @Field(() => String)
  firstName: string;

  @Field(() => String)
  lastName: string;

  @IsOptional()
  @Length(3, 20, { message: 'Username must be between 3 and 20 characters' })
  @Field(() => String, { nullable: true })
  username?: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => String, { defaultValue: 'user' })
  role: string;

  @Field(() => String, { nullable: true })
  createdBy: string;
}

@InputType()
export class UpdateUserInput {
  @Field(() => String, { nullable: true })
  emailAddress: string;

  @IsOptional()
  @Length(3, 20, { message: 'Username must be between 3 and 20 characters' })
  @Field(() => String, { nullable: true })
  username?: string;

  @Field(() => String, { nullable: true })
  firstName: string;

  @Field(() => String, { nullable: true })
  lastName: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  updatedBy?: string;

  @Field(() => String, { nullable: true })
  role?: string;
}
