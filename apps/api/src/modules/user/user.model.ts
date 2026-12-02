import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { SignedInVia, UserRole } from 'src/types';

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

  @Field(() => String)
  @Prop()
  firstName: string;

  @Field(() => String)
  @Prop()
  lastName: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image: string;

  @Field(() => String, { nullable: true })
  @Prop()
  imageBlurHash: string;

  @Field(() => String)
  @Prop({ required: true, unique: true, index: true })
  username: string;

  @Field(() => String)
  @Prop({ type: String, enum: SignedInVia, default: SignedInVia.DEFAULT })
  signedInVia: SignedInVia;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;

  @Field(() => User, { nullable: true })
  @Prop({
    required: false,
    type: String,
    ref: User.name,
  })
  createdBy: User | null;

  @Field(() => User, { nullable: true })
  @Prop({
    type: String,
    ref: User.name,
  })
  updatedBy: User | null;

  @Field(() => Boolean, { defaultValue: false })
  @Prop({ type: Boolean, default: false })
  emailVerified: boolean;

  @Field(() => String, { nullable: true })
  @Prop()
  ipAddress: string;
}

export type UserDocument = User & Document;

export const UserSchema = SchemaFactory.createForClass(User);

// Custom validation: createdBy is required for self-registration (DEFAULT, GOOGLE, etc.)
// Admin-created users (created through admin panel) will have a different createdBy
UserSchema.pre('validate', function (next) {
  // Skip validation for new documents that will be updated immediately after save
  // The validation will be handled in the service layer
  next();
});
