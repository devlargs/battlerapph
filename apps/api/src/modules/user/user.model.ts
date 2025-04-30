import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { UserRole } from 'src/types';

@ObjectType()
@Schema({ timestamps: true })
export class User {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.user),
  })
  _id: string;

  @Field(() => String)
  @Prop({ required: true, unique: true, index: true })
  emailAddress: string;

  @Field(() => String)
  @Prop({ type: String, enum: UserRole, default: 'user' })
  role: UserRole;

  @Field(() => String)
  @Prop({ required: true, unique: true, index: true })
  password: string;

  @Field(() => String, { nullable: true })
  @Prop()
  firstName: string;

  @Field(() => String, { nullable: true })
  @Prop()
  lastName: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image_blur_hash: string;

  @Field(() => String, { nullable: true })
  @Prop()
  username: string;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;

  @Field(() => User, { nullable: true })
  @Prop({
    required: true,
    type: String,
    ref: User.name,
  })
  createdBy: User;

  @Field(() => User, { nullable: true })
  @Prop({
    type: String,
    ref: User.name,
  })
  updatedBy: User | null;
}

export type UserDocument = User & Document;

export const UserSchema = SchemaFactory.createForClass(User);
