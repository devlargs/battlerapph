import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId, generateSlug } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';
import { Emcee } from '../emcee/emcee.model';
import { Event } from '../event/event.model';
import { League } from '../league/league.model';
import { BattleType } from './battle.enum';

@ObjectType()
@Schema({ timestamps: true })
export class Battle extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.battle),
  })
  _id: string;

  @Field(() => String)
  @Prop({ required: true, unique: true, index: true })
  name: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image: string;

  @Field(() => String, { nullable: true })
  @Prop()
  imageBlurHash: string;

  @Field(() => BattleType)
  @Prop({ type: String, enum: BattleType, required: true })
  type: BattleType;

  @Field(() => Boolean)
  @Prop({ type: Boolean, required: true, default: false })
  promo: boolean;

  @Field(() => League, { nullable: true })
  @Prop({
    type: String,
    ref: League.name,
    required: true,
  })
  league: League;

  @Field(() => Event)
  @Prop({
    type: String,
    ref: Event.name,
  })
  event: Event;

  @Field(() => [Emcee])
  @Prop({
    type: [{ type: String, ref: 'Emcee' }],
    required: true,
  })
  emcees: Emcee[];

  @Field(() => [Emcee], { nullable: true })
  @Prop({ type: [{ type: String, ref: 'Emcee' }] })
  winners: Emcee[];

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;

  @Field(() => [String])
  @Prop({ required: true })
  youtubeVideoUrls: string[];

  @Field(() => String, { nullable: true })
  @Prop({ unique: true })
  slug: string;
}

export type BattleDocument = Battle & Document;

export const BattleSchema = SchemaFactory.createForClass(Battle);

BattleSchema.pre('findOneAndUpdate', function (next) {
  this.set('slug', generateSlug(this.get('name')));
  next();
});
