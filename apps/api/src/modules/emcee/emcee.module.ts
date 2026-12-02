import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BattleRecordModule } from '../battle-record/battle-record.module';
import { BattleModule } from '../battle/battle.module';
import { CommonModule } from '../common/common.module';
import { ReppinModule } from '../reppin/reppin.module';
import { S3Module } from '../s3/s3.module';
import { TechniqueModule } from '../technique/technique.module';
import { Emcee, EmceeSchema } from './emcee.model';
import { EmceeResolver } from './emcee.resolver';
import { EmceeService } from './emcee.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Emcee.name, schema: EmceeSchema }]),
    BattleModule,
    BattleRecordModule,
    CommonModule,
    ReppinModule,
    S3Module,
    TechniqueModule,
  ],
  providers: [EmceeService, EmceeResolver],
  exports: [EmceeService],
})
export class EmceeModule {}
