import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId, generateSlug } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';

@ObjectType()
@Schema({ timestamps: true })
export class League extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.league),
  })
  _id: string;

  @Field(() => String)
  @Prop({ required: true, unique: true })
  name: string;

  // Optional Fields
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

  @Field(() => String, { nullable: true })
  @Prop()
  image: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image_blur_hash: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image_source: string;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;

  @Field(() => String, { nullable: true })
  @Prop({ unique: true })
  slug: string;
}

@ObjectType()
export class LeagueSelect {
  @Field(() => String)
  _id: string;

  @Field(() => String)
  name: string;
}

export type LeagueDocument = League & Document;

export const LeagueSchema = SchemaFactory.createForClass(League);

LeagueSchema.pre('findOneAndUpdate', function (next) {
  this.set('slug', generateSlug(this.get('name')));
  next();
});
