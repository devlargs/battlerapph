import { Field, InputType, Int } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsOptional, ValidateIf } from 'class-validator';
import { IsValidFeedbackField } from 'src/validators';
import { FeedbackField, FeedbackPage, FeedbackStatus } from './feedback.model';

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

  @IsNotEmpty({ message: 'Captcha token is required' })
  @Field(() => String)
  captchaToken: string;

  @ValidateIf((o) =>
    [FeedbackPage.EMCEE, FeedbackPage.LEAGUE, FeedbackPage.LOCATION].includes(
      o.page,
    ),
  )
  @IsNotEmpty({
    message: 'Field is required for emcee, league, and location pages',
  })
  @ValidateIf((o) => o.field != null)
  @IsValidFeedbackField()
  @Field(() => FeedbackField, { nullable: true })
  field?: FeedbackField;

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

  @Field(() => FeedbackStatus, { nullable: true })
  status?: FeedbackStatus;

  @Field(() => String, { nullable: true })
  sortBy?: 'page' | 'createdAt' | 'status';

  @Field(() => String, { nullable: true })
  sortOrder?: 'asc' | 'desc';
}
