import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { BaseSchema } from 'src/types/base-schema.type';

@ObjectType()
@Schema({ timestamps: true })
export class YoutubeViews extends BaseSchema {
    @Field(() => String)
    @Prop({
        type: String,
        default: () => generatePrefixedId('ytv'),
    })
    _id: string;

    @Field(() => String)
    @Prop({ required: true, index: true })
    battleSlug: string;

    @Field(() => String, { nullable: true })
    @Prop()
    ipAddress?: string;

    @Field(() => Date)
    createdAt: MongooseSchema.Types.Date;

    @Field(() => Date)
    updatedAt: MongooseSchema.Types.Date;
}

export type YoutubeViewsDocument = YoutubeViews & Document;

export const YoutubeViewsSchema = SchemaFactory.createForClass(YoutubeViews);
