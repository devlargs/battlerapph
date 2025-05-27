import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';
import { DocumentStatus } from 'src/types/document-status.enum.type';
import { Battle } from '../battle/battle.model';

@ObjectType()
@Schema({ timestamps: true })
export class Verse extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.verse),
  })
  _id: string;

  @Field(() => Battle)
  @Prop({
    required: true,
    type: String,
    ref: Battle.name,
  })
  battle: string;

  @Field(() => String)
  @Prop({
    type: String,
    enum: DocumentStatus,
    default: DocumentStatus.EMPTY,
  })
  status: DocumentStatus;

  @Field(() => String, { nullable: true })
  @Prop()
  verse: string;
}

export type VerseDocument = Verse & Document;

export const VerseSchema = SchemaFactory.createForClass(Verse);
