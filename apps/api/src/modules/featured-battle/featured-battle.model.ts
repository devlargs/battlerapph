import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';
import { Battle } from '../battle/battle.model';

@ObjectType()
@Schema({ timestamps: true })
export class FeaturedBattle extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.featuredBattle),
  })
  _id: string;

  /** Calendar month in YYYY-MM format, e.g. 2026-06 */
  @Field(() => String)
  @Prop({ required: true, unique: true, index: true })
  monthYear: string;

  @Field(() => Battle)
  @Prop({
    type: String,
    ref: Battle.name,
    required: true,
  })
  battle: Battle;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;
}

export type FeaturedBattleDocument = FeaturedBattle & Document;

export const FeaturedBattleSchema =
  SchemaFactory.createForClass(FeaturedBattle);
