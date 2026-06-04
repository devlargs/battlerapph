import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId, generateSlug } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';
import { Reppin } from '../reppin/reppin.model';
import { Technique } from '../technique/technique.model';

@ObjectType()
export class Hometown {
  @Field(() => String, { nullable: true })
  city?: string;

  @Field(() => String)
  province: string;

  @Field(() => String)
  region: string;
}

@ObjectType()
@Schema({ timestamps: true })
export class Emcee extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.emcee),
  })
  _id: string;

  @Field(() => [String])
  @Prop()
  accolades: string[];

  @Field(() => String, { nullable: true })
  @Prop()
  image: string;

  @Field(() => String, { nullable: true })
  @Prop()
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  @Prop()
  imageSource: string;

  @Field(() => String, { description: 'Emcee Alias - e.g. Loonie' })
  @Prop({ required: true, unique: true, index: true })
  alias: string;

  @Field(() => String, { nullable: true })
  @Prop()
  firstName: string;

  @Field(() => String, { nullable: true })
  @Prop()
  lastName: string;

  @Field(() => String, { nullable: true })
  @Prop()
  longDescription: string;

  @Field(() => [String], { nullable: true })
  @Prop()
  otherAliases: string[];

  @Field(() => [Reppin], { nullable: true })
  @Prop({ type: [{ type: String, ref: 'Reppin' }] })
  reppin: Reppin[];

  @Field(() => [Technique], { nullable: true })
  @Prop({ type: [{ type: String, ref: 'Technique' }] })
  techniques?: Technique[];

  @Field(() => String, { nullable: true })
  @Prop()
  shortDescription: string;

  @Field(() => String, { nullable: true })
  @Prop()
  facebook: string;

  @Field(() => String, { nullable: true })
  @Prop()
  instagram: string;

  @Field(() => String, { nullable: true })
  @Prop()
  twitter: string;

  @Field(() => String, { nullable: true })
  @Prop()
  youtube: string;

  @Field(() => String, { nullable: true })
  @Prop()
  spotify: string;

  @Field(() => [Hometown], { nullable: true })
  @Prop({
    type: [
      {
        city: { type: String, required: false },
        province: { type: String, required: true },
        region: { type: String, required: true },
      },
    ],
  })
  hometown?: Hometown[];

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;

  @Field(() => String, { nullable: true })
  @Prop({ unique: true })
  slug: string;

  @Field(() => Number)
  wins: number;

  @Field(() => Number)
  losses: number;

  @Field(() => Number)
  winRate: number;

  @Prop({ type: Boolean, default: false })
  isComplete: boolean;
}

export type EmceeDocument = Emcee & Document;

export const EmceeSchema = SchemaFactory.createForClass(Emcee);

EmceeSchema.pre('findOneAndUpdate', function (next) {
  if (this.get('alias')) {
    this.set('slug', generateSlug(this.get('alias')));
  }
  next();
});
