import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Field, ObjectType } from '@nestjs/graphql';
import { Document, Schema as MongooseSchema } from 'mongoose';

@ObjectType()
@Schema({ timestamps: true })
export class Emcee {
  @Field(() => String)
  _id: MongooseSchema.Types.ObjectId;

  @Field(() => [String])
  @Prop()
  accolades?: string[];

  @Field(() => String)
  @Prop()
  avatar?: string;

  @Field(() => String)
  @Prop()
  avatar_hashblur?: string;

  @Field(() => String)
  @Prop()
  avatar_source_url?: string;

  @Field(() => String, { description: 'Emcee Alias - e.g. Loonie' })
  @Prop({
    required: true,
    unique: true,
    index: {
      unique: true,
    },
  })
  alias: string;

  @Field(() => Date)
  @Prop()
  createdAt: MongooseSchema.Types.Date;

  @Field(() => String)
  @Prop()
  first_name?: string;

  @Field(() => String)
  @Prop()
  last_name?: string;

  @Field(() => String)
  @Prop()
  long_description?: string;

  @Field(() => [String])
  @Prop()
  other_aliases?: string[];

  // TODO - Create a new collection for rep groups
  // @Field(() => [String])
  // reppin?: [string];

  @Field(() => String)
  @Prop()
  short_description?: string;

  @Field(() => Date)
  @Prop()
  updatedAt: MongooseSchema.Types.Date;
}

export type EmceeDocument = Emcee & Document;

export const EmceeSchema = SchemaFactory.createForClass(Emcee);
