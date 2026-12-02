import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId, generateSlug } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';
import { League } from '../league/league.model';
import { Location } from '../location/location.model';

@ObjectType()
@Schema({ timestamps: true })
export class Event extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.event),
  })
  _id: string;

  @Field(() => String)
  @Prop({ required: true, unique: true, index: true })
  name: string;

  @Field(() => Location, { nullable: true })
  @Prop({
    required: true,
    type: String,
    ref: Location.name,
  })
  location: Location;

  @Field(() => League, { nullable: true })
  @Prop({
    type: String,
    ref: League.name,
    required: true,
  })
  league: League;

  @Field(() => Date)
  @Prop()
  date: MongooseSchema.Types.Date;

  @Field(() => String, { nullable: true })
  @Prop()
  image: string;

  @Field(() => String, { nullable: true })
  @Prop()
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  @Prop()
  imageSource: string;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;

  @Field(() => String, { nullable: true })
  @Prop({ unique: true })
  slug: string;

  @Prop({ type: Boolean, default: false })
  isComplete: boolean;
}

@ObjectType()
export class EventSelect {
  @Field(() => String)
  _id: string;

  @Field(() => String)
  name: string;
}

export type EventDocument = Event & Document;

export const EventSchema = SchemaFactory.createForClass(Event);

EventSchema.pre('findOneAndUpdate', function (next) {
  if (this.get('name')) {
    this.set('slug', generateSlug(this.get('name')));
  }
  next();
});
