import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId, generateSlug } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';

@ObjectType()
@Schema({ timestamps: true })
export class Location extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.location),
  })
  _id: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image: string;

  @Field(() => String, { nullable: true })
  @Prop()
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  @Prop()
  imageSource: string;

  @Field(() => String)
  @Prop({ required: true, unique: true, index: true })
  name: string;

  @Field(() => String)
  @Prop({ required: true })
  address: string;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;

  @Field(() => String, { nullable: true })
  @Prop({ unique: true })
  slug: string;

  @Field(() => String, { nullable: true })
  @Prop()
  email: string;

  @Field(() => String, { nullable: true })
  @Prop()
  phone: string;

  @Field(() => String, { nullable: true })
  @Prop()
  googleEmbedUrl: string;

  @Field(() => String)
  @Prop()
  province: string;

  @Field(() => String)
  @Prop()
  region: string;

  @Prop({ type: Boolean, default: false })
  isComplete: boolean;
}

@ObjectType()
export class Province {
  @Field()
  id: string;

  @Field()
  name: string;

  @Field()
  region: string;
}

@ObjectType()
export class Region {
  @Field()
  id: string;

  @Field()
  name: string;

  @Field()
  label: string;
}

@ObjectType()
export class City {
  @Field()
  name: string;

  @Field()
  province: string;

  @Field()
  region: string;
}

export type LocationDocument = Location & Document;

export const LocationSchema = SchemaFactory.createForClass(Location);

LocationSchema.pre('findOneAndUpdate', function (next) {
  if (this.get('name')) {
    this.set('slug', generateSlug(this.get('name')));
  }
  next();
});
