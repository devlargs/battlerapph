import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommonModule } from '../common/common.module';
import { EventModule } from '../event/event.module';
import { FounderModule } from '../founder/founder.module';
import { S3Module } from '../s3/s3.module';
import { League, LeagueSchema } from './league.model';
import { LeagueResolver } from './league.resolver';
import { LeagueService } from './league.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: League.name, schema: LeagueSchema }]),
    forwardRef(() => EventModule),
    forwardRef(() => FounderModule),
    CommonModule,
    S3Module,
  ],
  providers: [
    {
      provide: 'LeagueServiceHelpers',
      useClass: LeagueService,
    },
    LeagueService,
    LeagueResolver,
  ],
  exports: [LeagueService, 'LeagueServiceHelpers'],
})
export class LeagueModule {}
