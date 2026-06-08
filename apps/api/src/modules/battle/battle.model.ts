import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId, generateSlug } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';
import { Emcee } from '../emcee/emcee.model';
import { Event } from '../event/event.model';
import { BattleType, VerseStatus } from './battle.enum';
import {
  JudgingEntry,
  LineRhymeTag,
  VerseGroup,
  VerseLine,
} from './battle.type';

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
  @Prop({ unique: true, sparse: true, index: true })
  youtubeId?: string;

  @Field(() => [VerseLine], { nullable: true })
  @Prop({
    type: [
      {
        id: { type: Number, required: true },
        uid: { type: String, required: false, index: false },
        timestamp: { type: Number, required: true },
        roundNumber: { type: Number, default: null },
        speaker: { type: String, required: true },
        text: { type: String, required: true },
      },
    ],
    default: null,
  })
  verses?: VerseLine[];

  @Field(() => [VerseGroup], { nullable: true })
  @Prop({
    type: [
      {
        id: { type: String, required: true },
        roundNumber: { type: Number, required: true },
        speaker: { type: String, required: true },
        startLineId: { type: Number, required: true },
        endLineId: { type: Number, required: true },
        label: { type: String, default: null },
        explanation: { type: String, default: null },
        techniques: { type: [String], default: [] },
      },
    ],
    default: null,
  })
  verseGroups?: VerseGroup[];

  @Field(() => [LineRhymeTag], { nullable: true })
  @Prop({
    type: [
      {
        id: { type: String, required: true },
        lineId: { type: Number, required: true },
        syllables: {
          type: [
            {
              word: { type: String, required: true },
              color: { type: String, required: true },
              start: { type: Number, required: true },
              end: { type: Number, required: true },
            },
          ],
          required: true,
        },
      },
    ],
    default: null,
  })
  rhymeTags?: LineRhymeTag[];

  // YouTube statistics from the first video URL
  @Field(() => Int, { nullable: true })
  @Prop({ type: Number, default: 0 })
  youtubeViews?: number;

  @Field(() => Int, { nullable: true })
  @Prop({ type: Number, default: 0 })
  youtubeLikes?: number;

  @Field(() => String, { nullable: true })
  @Prop({ unique: true })
  slug: string;

  @Field(() => [String], { nullable: true })
  @Prop()
  hashtags: string[];

  @Field(() => String, { nullable: true, defaultValue: null })
  @Prop()
  verse: string;

  @Field(() => String, { nullable: true })
  @Prop()
  verseClean: string; // Clean text version for better searching

  @Field(() => VerseStatus)
  @Prop({ type: String, enum: VerseStatus, default: VerseStatus.EMPTY })
  status: VerseStatus;

  @Prop({ type: Boolean, default: false })
  isComplete: boolean;

  @Prop({ type: Boolean, default: false })
  verseIsComplete: boolean;

  @Field(() => Float, { nullable: true })
  relevanceScore?: number; // Computed field for search results

  @Field(() => String, { nullable: true })
  matchedParagraph?: string; // Computed field: the <p>...</p> that matched the search
}

export type BattleDocument = Battle & Document;

export const BattleSchema = SchemaFactory.createForClass(Battle);

// Create text index for search functionality
BattleSchema.index(
  {
    verseClean: 'text',
    name: 'text',
  },
  {
    weights: { verseClean: 10, name: 5 },
    name: 'battle_text_search',
  },
);

BattleSchema.pre('save', function (next) {
  this.set('slug', generateSlug(this.get('name')));

  // Clean verse text for better searching
  if (this.get('verse')) {
    this.set('verseClean', cleanVerseText(this.get('verse')));
  }

  next();
});

BattleSchema.pre('findOneAndUpdate', function (next) {
  if (this.get('name')) {
    this.set('slug', generateSlug(this.get('name')));
  }

  // Clean verse text for better searching
  if (this.get('verse')) {
    this.set('verseClean', cleanVerseText(this.get('verse')));
  }

  next();
});

// Helper function to clean verse text
function cleanVerseText(verse: string): string {
  if (!verse) return '';

  return (
    verse
      // Remove HTML tags
      .replace(/<[^>]*>/g, ' ')
      // Replace multiple spaces with single space
      .replace(/\s+/g, ' ')
      // Remove extra punctuation but keep essential ones
      .replace(/[^\w\s\-']/g, ' ')
      // Normalize to lowercase
      .toLowerCase()
      // Trim whitespace
      .trim()
  );
}
