import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';

export enum FeedbackPage {
  EMCEE = 'emcee',
  BATTLE = 'battle',
  VERSE = 'verse',
  LEAGUE = 'league',
  LOCATION = 'location',
}

export enum FeedbackStatus {
  PENDING = 'pending',
  REJECTED = 'rejected',
  APPROVED = 'approved',
}

export enum FeedbackField {
  // EMCEE fields
  ALIAS = 'alias',
  FIRST_NAME = 'firstName',
  LAST_NAME = 'lastName',
  SHORT_DESCRIPTION = 'shortDescription',
  LOCATION = 'location',
  LONG_DESCRIPTION = 'longDescription',
  HOMETOWN = 'hometown',
  FACEBOOK = 'facebook',
  INSTAGRAM = 'instagram',
  TWITTER = 'twitter',
  YOUTUBE = 'youtube',
  SPOTIFY = 'spotify',
  // LEAGUE fields
  ABOUT = 'about',
  // LOCATION fields
  PHONE = 'phone',
  ADDRESS = 'address',
  EMAIL = 'email',
}

export const VALID_FIELDS_BY_PAGE: Partial<
  Record<FeedbackPage, FeedbackField[]>
> = {
  [FeedbackPage.EMCEE]: [
    FeedbackField.ALIAS,
    FeedbackField.FIRST_NAME,
    FeedbackField.LAST_NAME,
    FeedbackField.SHORT_DESCRIPTION,
    FeedbackField.LOCATION,
    FeedbackField.LONG_DESCRIPTION,
    FeedbackField.HOMETOWN,
    FeedbackField.FACEBOOK,
    FeedbackField.INSTAGRAM,
    FeedbackField.TWITTER,
    FeedbackField.YOUTUBE,
    FeedbackField.SPOTIFY,
  ],
  [FeedbackPage.LEAGUE]: [FeedbackField.ABOUT],
  [FeedbackPage.LOCATION]: [
    FeedbackField.PHONE,
    FeedbackField.ADDRESS,
    FeedbackField.EMAIL,
  ],
};

registerEnumType(FeedbackPage, {
  name: 'FeedbackPage',
  description: 'The page where feedback was submitted',
});

registerEnumType(FeedbackStatus, {
  name: 'FeedbackStatus',
  description: 'The status of the feedback',
});

registerEnumType(FeedbackField, {
  name: 'FeedbackField',
  description: 'Valid fields for page-specific feedback',
});

@ObjectType()
@Schema({ timestamps: true })
export class Feedback extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.feedback),
  })
  _id: string;

  @Field(() => FeedbackPage)
  @Prop({ type: String, enum: FeedbackPage, required: true })
  page: FeedbackPage;

  @Field(() => String)
  @Prop({ required: true })
  pageId: string;

  @Field(() => String)
  @Prop({ required: true })
  content: string;

  @Field(() => FeedbackField, { nullable: true })
  @Prop({ type: String, enum: FeedbackField, required: false })
  field?: FeedbackField;

  @Field(() => String, { nullable: true })
  slug?: string;

  @Field(() => String)
  @Prop({ required: true })
  ipAddress: string;

  @Field(() => FeedbackStatus)
  @Prop({
    type: String,
    enum: FeedbackStatus,
    default: FeedbackStatus.PENDING,
  })
  status: FeedbackStatus;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;
}

export type FeedbackDocument = Feedback & Document;

export const FeedbackSchema = SchemaFactory.createForClass(Feedback);
