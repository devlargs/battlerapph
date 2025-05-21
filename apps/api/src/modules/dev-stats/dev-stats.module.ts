import { Module } from '@nestjs/common';
import { BattleModule } from '../battle/battle.module';
import { EmceeModule } from '../emcee/emcee.module';
import { EventModule } from '../event/event.module';
import { LeagueModule } from '../league/league.module';
import { LocationModule } from '../location/location.module';
import { S3Module } from '../s3/s3.module';
import { UserModule } from '../user/user.module';
import { VerseModule } from '../verse/verse.module';
import { DevStatsResolver } from './dev-stats.resolver';
import { DevStatsService } from './dev-stats.service';

@Module({
  imports: [
    EmceeModule,
    EventModule,
    LocationModule,
    S3Module,
    UserModule,
    LeagueModule,
    BattleModule,
    VerseModule,
  ],
  providers: [DevStatsResolver, DevStatsService],
})
export class DevStatsModule {}
