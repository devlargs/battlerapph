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

  @Field(() => Location, { nullable: true })
  @Prop({ type: [MongooseSchema.Types.ObjectId], ref: Location.name })
  location?: Location;

  @Field(() => League, { nullable: true })
  @Prop({ type: [MongooseSchema.Types.ObjectId], ref: League.name })
  league?: League;
}

export type EventDocument = Event & Document;

export const EventSchema = SchemaFactory.createForClass(Event);
