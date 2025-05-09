import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BattleModule } from '../battle/battle.module';
import { EventModule } from '../event/event.module';
import { Verse, VerseSchema } from './verse.model';
import { VerseResolver } from './verse.resolver';
import { VerseService } from './verse.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Verse.name, schema: VerseSchema }]),
    EventModule,
    forwardRef(() => BattleModule),
  ],
  providers: [VerseService, VerseResolver],
  exports: [VerseService],
})
export class VerseModule {}
