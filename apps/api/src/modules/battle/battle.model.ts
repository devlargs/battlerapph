import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';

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
}

export type BattleDocument = Battle & Document;

export const BattleSchema = SchemaFactory.createForClass(Battle);
