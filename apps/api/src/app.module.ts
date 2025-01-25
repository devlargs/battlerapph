import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';

import { EmceeModule } from './modules/emcee/emcee.module';
import { join } from 'path';
import { BattleModule } from './modules/battle/battle.module';
import { LocationModule } from './modules/location/location.module';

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
    EmceeModule,
    BattleModule,
    LocationModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
