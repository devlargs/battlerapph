import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';

@ObjectType()
@Schema({ timestamps: true, collection: 'verse_groups' })
export class VerseGroupEntity extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.verseGroup),
  })
  _id: string;

  @Field(() => String)
  @Prop({ required: true, index: true })
  battleId: string;

  @Field(() => Int)
  @Prop({ required: true })
  roundNumber: number;

  @Field(() => String)
  @Prop({ required: true })
  speaker: string;

  @Field(() => Int)
  @Prop({ required: true })
  startLineId: number;

  @Field(() => Int)
  @Prop({ required: true })
  endLineId: number;

  @Field(() => String, { nullable: true })
  @Prop({ default: null, index: true })
  startLineUid?: string;

  @Field(() => String, { nullable: true })
  @Prop({ default: null, index: true })
  endLineUid?: string;

  @Field(() => String, { nullable: true })
  @Prop({ default: null })
  label?: string;

  @Field(() => String, { nullable: true })
  @Prop({ default: null })
  explanation?: string;

  @Field(() => [String])
  @Prop({ type: [String], default: [] })
  techniques: string[];

  createdAt: MongooseSchema.Types.Date;
  updatedAt: MongooseSchema.Types.Date;
}

export type VerseGroupDocument = VerseGroupEntity & Document;

export const VerseGroupSchema = SchemaFactory.createForClass(VerseGroupEntity);

VerseGroupSchema.index({ battleId: 1, startLineId: 1 });
VerseGroupSchema.index({ label: 'text' });
