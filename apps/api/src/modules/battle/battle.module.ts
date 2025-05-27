import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';

import { BattleRecordModule } from '../battle-record/battle-record.module';
import { EventModule } from '../event/event.module';
import { S3Module } from '../s3/s3.module';
import { VerseModule } from '../verse/verse.module';
import { Battle, BattleSchema } from './battle.model';
import { BattleResolver } from './battle.resolver';
import { BattleService } from './battle.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Battle.name, schema: BattleSchema }]),
    BattleRecordModule,
    forwardRef(() => EventModule),
    forwardRef(() => VerseModule),
    S3Module,
  ],
  providers: [
    BattleService,
    BattleResolver,
    {
      provide: 'DATABASE_CONNECTION',
      useFactory: (connection) => connection,
      inject: [getConnectionToken()],
    },
    {
      provide: 'BattleServiceHelpers',
      useClass: BattleService,
    },
  ],
  exports: [
    BattleService,
    'BattleServiceHelpers',
    MongooseModule.forFeature([{ name: Battle.name, schema: BattleSchema }]),
  ],
})
export class BattleModule {}
