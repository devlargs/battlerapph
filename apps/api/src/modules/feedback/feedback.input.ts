import { Field, InputType, Int } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsOptional } from 'class-validator';
import { StringFilterInput } from 'src/types';
import { FeedbackPage, FeedbackStatus } from './feedback.model';

@InputType()
export class CreateFeedbackInput {
  @IsEnum(FeedbackPage, {
    message: 'Page must be one of: emcee, battle, verse, league, location',
  })
  @Field(() => FeedbackPage)
  page: FeedbackPage;

  @IsNotEmpty({ message: 'Page ID is required' })
  @Field(() => String)
  pageId: string;

  @IsNotEmpty({ message: 'Content is required' })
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
  @Field(() => String, { nullable: true })
  pageId?: string;

  @IsNotEmpty({ message: 'Content is required' })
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

  @Field(() => StringFilterInput, { nullable: true })
  pageId?: StringFilterInput;

  @Field(() => FeedbackPage, { nullable: true })
  pageFilter?: FeedbackPage;

  @Field(() => FeedbackStatus, { nullable: true })
  statusFilter?: FeedbackStatus;

  @Field(() => String, { nullable: true })
  sortBy?: 'page' | 'pageId' | 'createdAt' | 'content' | 'status';

  @Field(() => String, { nullable: true })
  sortOrder?: 'asc' | 'desc';
}
