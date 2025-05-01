import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';
import { BattleType } from '../battle/battle.enum';

@ObjectType()
@Schema({ timestamps: true })
export class BattleRecord extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.battleRecord),
  })
  _id: string;

  @Field(() => String)
  @Prop({ required: true })
  participantId: string;

  @Field(() => String)
  @Prop({ required: true, index: true })
  battleId: string;

  @Field(() => String)
  @Prop({ required: true, index: true })
  leagueId: string;

  @Field(() => BattleType)
  @Prop({ type: String, enum: BattleType, required: true })
  battleType: BattleType;

  @Field(() => Boolean)
  @Prop({ type: Boolean, required: true })
  isWinner: boolean;

  @Field(() => Boolean)
  @Prop({ type: Boolean, required: true })
  isPromo: boolean;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;
}

export type BattleRecordDocument = BattleRecord & Document;

export const BattleRecordSchema = SchemaFactory.createForClass(BattleRecord);
