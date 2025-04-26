import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { League } from '../league/league.model';
import { Location } from '../location/location.model';
import { User } from '../user/user.model';

@ObjectType()
@Schema({ timestamps: true })
export class Event {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.event),
  })
  _id: string;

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
    type: String,
    ref: Location.name,
  })
  location: Location;

  @Field(() => League)
  @Prop({
    type: String,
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

  @Field(() => User)
  @Prop({
    required: true,
    type: String,
    ref: User.name,
  })
  createdBy: User;

  @Field(() => User)
  @Prop({
    type: String,
    ref: User.name,
  })
  updatedBy: User;
}

export type EventDocument = Event & Document;

export const EventSchema = SchemaFactory.createForClass(Event);
