import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EventModule } from '../event/event.module';
import { Verse, VerseSchema } from './verse.model';
import { VerseResolver } from './verse.resolver';
import { VerseService } from './verse.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Verse.name, schema: VerseSchema }]),
    EventModule,
  ],
  providers: [VerseService, VerseResolver],
  exports: [VerseService],
})
export class VerseModule {}
