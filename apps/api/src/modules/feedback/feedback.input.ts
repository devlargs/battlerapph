import { Field, InputType, Int } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsOptional, Length } from 'class-validator';
import { StringFilterInput } from 'src/types';
import { FeedbackPage } from './feedback.model';

@InputType()
export class CreateFeedbackInput {
  @IsEnum(FeedbackPage, {
    message: 'Page must be one of: emcee, battle, verse, league, location',
  })
  @Field(() => FeedbackPage)
  page: FeedbackPage;

  @IsNotEmpty({ message: 'Content is required' })
  @Length(1, 1000, { message: 'Content must be between 1 and 1000 characters' })
  @Field(() => String)
  content: string;

  @IsOptional()
  @Field(() => String, { nullable: true })
  createdBy?: string;
}

@InputType()
export class UpdateFeedbackInput {
  @IsOptional()
  @IsEnum(FeedbackPage, {
    message: 'Page must be one of: emcee, battle, verse, league, location',
  })
  @Field(() => FeedbackPage, { nullable: true })
  page?: FeedbackPage;

  @IsOptional()
  @Length(1, 1000, { message: 'Content must be between 1 and 1000 characters' })
  @Field(() => String, { nullable: true })
  content?: string;

  @IsOptional()
  @Field(() => String, { nullable: true })
  updatedBy?: string;
}

@InputType()
export class FeedbackFilterInput {
  @Field(() => Int, { nullable: true })
  page?: number;

  @Field(() => Int, { nullable: true })
  limit?: number;

  @Field(() => StringFilterInput, { nullable: true })
  content?: StringFilterInput;

  @Field(() => FeedbackPage, { nullable: true })
  pageFilter?: FeedbackPage;

  @Field(() => String, { nullable: true })
  sortBy?: 'page' | 'createdAt' | 'content';

  @Field(() => String, { nullable: true })
  sortOrder?: 'asc' | 'desc';
}
