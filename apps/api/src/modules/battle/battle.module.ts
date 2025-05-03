import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { BattleRecordModule } from '../battle-record/battle-record.module';
import { FileUploadController } from '../file-upload/file-upload.controller';
import { FileUploadModule } from '../file-upload/file-upload.module';
import { Battle, BattleSchema } from './battle.model';
import { BattleResolver } from './battle.resolver';
import { BattleService } from './battle.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Battle.name, schema: BattleSchema }]),
    BattleRecordModule,
    FileUploadModule,
  ],
  providers: [BattleService, BattleResolver, FileUploadController],
  exports: [
    BattleService,
    MongooseModule.forFeature([{ name: Battle.name, schema: BattleSchema }]),
  ],
})
export class BattleModule {}
