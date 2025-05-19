import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId, generateSlug } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';

@ObjectType()
@Schema({ timestamps: true })
export class Emcee extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.emcee),
  })
  _id: string;

  @Field(() => [String])
  @Prop()
  accolades: string[];

  @Field(() => String, { nullable: true })
  @Prop()
  image: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image_blur_hash: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image_source: string;

  @Field(() => String, { description: 'Emcee Alias - e.g. Loonie' })
  @Prop({ required: true, unique: true, index: true })
  alias: string;

  @Field(() => String, { nullable: true })
  @Prop()
  first_name: string;

  @Field(() => String, { nullable: true })
  @Prop()
  last_name: string;

  @Field(() => String, { nullable: true })
  @Prop()
  long_description: string;

  @Field(() => [String], { nullable: true })
  @Prop()
  other_aliases: string[];

  // TODO - Create a new collection for rep groups
  // @Field(() => [String])
  // reppin?: [string];

  @Field(() => String, { nullable: true })
  @Prop()
  short_description: string;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;

  @Field(() => String, { nullable: true })
  @Prop({ unique: true })
  slug: string;

  @Field(() => Number)
  wins: number;

  @Field(() => Number)
  losses: number;

  @Field(() => Number)
  win_rate: number;
}

export type EmceeDocument = Emcee & Document;

export const EmceeSchema = SchemaFactory.createForClass(Emcee);

EmceeSchema.pre('findOneAndUpdate', function (next) {
  this.set('slug', generateSlug(this.get('alias')));
  next();
});
