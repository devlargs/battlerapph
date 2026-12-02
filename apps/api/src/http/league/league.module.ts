import { Module } from '@nestjs/common';
import { LeagueModule as GraphQLLeagueModule } from '../../modules/league/league.module';
import { LeagueController } from './league.controller';

@Module({
  imports: [GraphQLLeagueModule],
  controllers: [LeagueController],
})
export class HttpLeagueModule {}
