import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Field, ObjectType } from '@nestjs/graphql';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Location } from '../location/location.model';
import { League } from '../league/league.model';

@ObjectType()
@Schema({ timestamps: true })
export class Event {
  @Field(() => String)
  _id: MongooseSchema.Types.ObjectId;

  @Field(() => String)
  @Prop({ required: true, unique: true, index: true })
  name: string;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;

  @Field(() => Location)
  @Prop({
    required: true,
    type: [MongooseSchema.Types.ObjectId],
    ref: Location.name,
  })
  location: Location;

  @Field(() => League)
  @Prop({
    type: [MongooseSchema.Types.ObjectId],
    ref: League.name,
    required: true,
  })
  league: League;

  @Field(() => [Date])
  @Prop({
    type: [Date],
    required: true,
    validate: {
      validator: (value: MongooseSchema.Types.Date[]) => value.length > 0,
      message: 'The date field must contain at least one date.',
    },
  })
  date: MongooseSchema.Types.Date[];
}

export type EventDocument = Event & Document;

export const EventSchema = SchemaFactory.createForClass(Event);
