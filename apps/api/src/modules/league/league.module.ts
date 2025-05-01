import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EventModule } from '../event/event.module';
import { FileUploadModule } from '../file-upload/file-upload.module';
import { League, LeagueSchema } from './league.model';
import { LeagueResolver } from './league.resolver';
import { LeagueService } from './league.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: League.name, schema: LeagueSchema }]),
    FileUploadModule,
    EventModule,
  ],
  providers: [LeagueService, LeagueResolver],
  exports: [LeagueService],
})
export class LeagueModule {}
