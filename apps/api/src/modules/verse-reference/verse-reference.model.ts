import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';
import { VerseReferenceKind, VerseReferenceScope } from '../battle/battle.enum';

@ObjectType()
@Schema({ timestamps: true, collection: 'verse_references' })
export class VerseReferenceEntity extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.verseReference),
  })
  _id: string;

  @Field(() => String)
  @Prop({ required: true, index: true })
  sourceBattleId: string;

  @Field(() => VerseReferenceScope)
  @Prop({
    type: String,
    required: true,
    enum: VerseReferenceScope,
    index: true,
  })
  scope: VerseReferenceScope;

  @Field(() => VerseReferenceKind)
  @Prop({ type: String, required: true, enum: VerseReferenceKind, index: true })
  kind: VerseReferenceKind;

  @Field(() => Int, { nullable: true })
  @Prop({ default: null })
  lineId?: number;

  @Field(() => String, { nullable: true })
  @Prop({ default: null, index: true })
  lineUid?: string;

  @Field(() => String, { nullable: true })
  @Prop({ default: null, index: true })
  verseGroupId?: string;

  @Field(() => Int, { nullable: true })
  @Prop({ default: null })
  start?: number;

  @Field(() => Int, { nullable: true })
  @Prop({ default: null })
  end?: number;

  @Field(() => Int, { nullable: true })
  @Prop({ default: null })
  targetLineId?: number;

  @Field(() => String, { nullable: true })
  @Prop({ default: null, index: true })
  targetLineUid?: string;

  @Field(() => String, { nullable: true })
  @Prop({ default: null, index: true })
  targetVerseGroupId?: string;

  @Field(() => String, { nullable: true })
  @Prop({ default: null, index: true })
  targetEmceeId?: string;

  @Field(() => String, { nullable: true })
  @Prop({ default: null, index: true })
  targetLeagueId?: string;

  @Field(() => String, { nullable: true })
  @Prop({ default: null, index: true })
  targetBattleId?: string;

  @Field(() => String, { nullable: true })
  @Prop({ default: null, index: true })
  targetEventId?: string;

  @Field(() => String, { nullable: true })
  @Prop({ default: null })
  externalLabel?: string;

  @Field(() => String, { nullable: true })
  @Prop({ default: null })
  externalUrl?: string;

  createdAt: MongooseSchema.Types.Date;
  updatedAt: MongooseSchema.Types.Date;
}

export type VerseReferenceDocument = VerseReferenceEntity & Document;

export const VerseReferenceSchema =
  SchemaFactory.createForClass(VerseReferenceEntity);

VerseReferenceSchema.index({ sourceBattleId: 1, lineId: 1 });
VerseReferenceSchema.index({ targetBattleId: 1, targetLineUid: 1 });
VerseReferenceSchema.index({ targetVerseGroupId: 1 });
VerseReferenceSchema.index({ targetEmceeId: 1 });
