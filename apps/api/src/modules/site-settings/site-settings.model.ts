import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { User } from '../user/user.model';

export enum SiteSettingsType {
  PRIVACY_POLICY = 'PRIVACY_POLICY',
  TERMS_AND_CONDITIONS = 'TERMS_AND_CONDITIONS',
  COPYRIGHT_DISCLAIMER = 'COPYRIGHT_DISCLAIMER',
  ABOUT = 'ABOUT',
}

registerEnumType(SiteSettingsType, {
  name: 'SiteSettingsType',
});

@ObjectType()
@Schema({ timestamps: true })
export class SiteSettings {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.siteSettings),
  })
  _id: string;

  @Field(() => String)
  @Prop({ required: false, default: '' })
  content: string;

  @Field(() => SiteSettingsType)
  @Prop({
    required: true,
    unique: true,
    enum: SiteSettingsType,
  })
  type: SiteSettingsType;

  @Field(() => User, { nullable: true })
  @Prop({
    required: false,
    type: String,
    ref: User.name,
    default: null,
  })
  createdBy: User | null;

  @Field(() => User, { nullable: true })
  @Prop({
    required: false,
    type: String,
    ref: User.name,
    default: null,
  })
  updatedBy: User | null;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;
}

export type SiteSettingsDocument = SiteSettings & Document;

export const SiteSettingsSchema = SchemaFactory.createForClass(SiteSettings);
