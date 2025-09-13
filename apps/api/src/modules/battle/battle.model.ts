import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId, generateSlug } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';
import { Emcee } from '../emcee/emcee.model';
import { Event } from '../event/event.model';
import { BattleType, VerseStatus } from './battle.enum';
import { JudgingEntry } from './battle.type';

export interface JudgingEntryDb {
  judgeId: string;
  content: string;
  votedFor: string[];
}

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

  @Field(() => [JudgingEntry], { nullable: true })
  @Prop({
    type: [
      {
        judgeId: { type: String, required: true },
        content: { type: String, required: true },
        votedFor: { type: [String], required: true },
      },
    ],
    default: [],
  })
  judging: JudgingEntryDb[];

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

  @Field(() => [String], { nullable: true })
  @Prop()
  hashtags: string[];

  @Field(() => String, { nullable: true, defaultValue: null })
  @Prop()
  verse: string;

  @Field(() => VerseStatus)
  @Prop({ type: String, enum: VerseStatus, default: VerseStatus.EMPTY })
  status: VerseStatus;
}

export type BattleDocument = Battle & Document;

export const BattleSchema = SchemaFactory.createForClass(Battle);

BattleSchema.pre('save', function (next) {
  this.set('slug', generateSlug(this.get('name')));
  next();
});

BattleSchema.pre('findOneAndUpdate', function (next) {
  if (this.get('name')) {
    this.set('slug', generateSlug(this.get('name')));
  }
  next();
});
