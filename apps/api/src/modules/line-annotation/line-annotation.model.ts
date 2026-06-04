import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';

@Schema({ timestamps: true })
export class LineAnnotation extends BaseSchema {
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.lineAnnotation),
  })
  _id: string;

  @Prop({ required: true, index: true })
  battleId: string;

  @Prop({ required: true, index: true })
  lineUid: string;

  @Prop({ required: true })
  lineId: number;

  @Prop({ required: true, min: 0 })
  start: number;

  @Prop({ required: true, min: 0 })
  end: number;

  @Prop({ required: true, trim: true })
  body: string;

  createdAt: MongooseSchema.Types.Date;
  updatedAt: MongooseSchema.Types.Date;
}

export type LineAnnotationDocument = LineAnnotation & Document;

export const LineAnnotationSchema =
  SchemaFactory.createForClass(LineAnnotation);

LineAnnotationSchema.index({ battleId: 1, createdAt: 1 });
LineAnnotationSchema.index({ battleId: 1, lineUid: 1 });
