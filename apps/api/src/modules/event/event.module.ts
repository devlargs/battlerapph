import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BattleModule } from '../battle/battle.module';
import { FileUploadModule } from '../file-upload/file-upload.module';

import { Event, EventSchema } from './event.model';
import { EventResolver } from './event.resolver';
import { EventService } from './event.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Event.name, schema: EventSchema }]),
    FileUploadModule,
    forwardRef(() => BattleModule),
  ],
  providers: [EventService, EventResolver],
  exports: [EventService],
})
export class EventModule {}
