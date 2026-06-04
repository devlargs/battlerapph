import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Battle, BattleSchema } from '../battle/battle.model';
import { LineAnnotation, LineAnnotationSchema } from './line-annotation.model';
import { LineAnnotationService } from './line-annotation.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: LineAnnotation.name, schema: LineAnnotationSchema },
      { name: Battle.name, schema: BattleSchema },
    ]),
  ],
  providers: [LineAnnotationService],
  exports: [LineAnnotationService],
})
export class LineAnnotationModule {}
