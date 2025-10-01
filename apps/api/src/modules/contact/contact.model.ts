import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';
import { User } from '../user/user.model';

@ObjectType()
@Schema({ timestamps: true })
export class Contact extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.contact),
  })
  _id: string;

  @Field(() => String)
  @Prop({ required: true })
  firstName: string;

  @Field(() => String)
  @Prop({ required: true })
  lastName: string;

  @Field(() => Boolean)
  @Prop({ default: false })
  archived: boolean;

  @Field(() => String)
  @Prop({ required: true })
  emailAddress: string;

  @Field(() => String)
  @Prop({ required: true })
  concern: string;

  @Field(() => String, { nullable: true })
  @Prop({ required: false })
  ipAddress?: string;

  @Field(() => User, { nullable: true })
  @Prop({
    required: false,
    type: String,
    ref: User.name,
  })
  createdBy: User | null;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;
}

export type ContactDocument = Contact & Document;

export const ContactSchema = SchemaFactory.createForClass(Contact);
