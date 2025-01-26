import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { join } from 'path';

import { EmceeModule } from './modules/emcee/emcee.module';
import { BattleModule } from './modules/battle/battle.module';
import { LocationModule } from './modules/location/location.module';
import { LeagueModule } from './modules/league/league.module';
import { EventModule } from './modules/event/event.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      introspection: JSON.parse(process.env.INTROSPECTION),
      driver: ApolloDriver,
      playground: true,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      buildSchemaOptions: {
        numberScalarMode: 'integer',
      },
    }),
    MongooseModule.forRoot(process.env.MONGO_CONNECTION_URI, {
      autoIndex: true,
    }),
    BattleModule,
    EmceeModule,
    EventModule,
    LeagueModule,
    LocationModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
