import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId, generateSlug } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';

@ObjectType()
@Schema({ timestamps: true })
export class Founder extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.founder),
  })
  _id: string;

  @Field(() => String)
  @Prop({ required: true, unique: true, index: true })
  alias: string;

  @Field(() => String, { nullable: true })
  @Prop()
  firstName?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  lastName?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  imageSource?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  imageBlurHash?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  facebook?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  instagram?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  twitter?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  website?: string;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;

  @Field(() => String, { nullable: true })
  @Prop({ unique: true })
  slug: string;
}

@ObjectType()
export class FounderSelect {
  @Field(() => String)
  _id: string;

  @Field(() => String)
  alias: string;

  @Field(() => String)
  slug: string;
}

export type FounderDocument = Founder & Document;

export const FounderSchema = SchemaFactory.createForClass(Founder);

FounderSchema.pre('findOneAndUpdate', function (next) {
  if (this.get('alias')) {
    this.set('slug', generateSlug(this.get('alias')));
  }
  next();
});
