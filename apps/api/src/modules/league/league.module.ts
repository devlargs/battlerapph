import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { League, LeagueSchema } from './league.model';
import { LeagueService } from './league.service';
import { LeagueResolver } from './league.resolver';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: League.name, schema: LeagueSchema }]),
  ],
  providers: [LeagueService, LeagueResolver],
})
export class LeagueModule {}
