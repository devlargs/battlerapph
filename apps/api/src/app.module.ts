import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { MongooseModule } from '@nestjs/mongoose';

import { EmceeModule } from './modules/emcee/emcee.module';
import { join } from 'path';
import { BattleModule } from './modules/battle/battle.module';

console.log(process.env);

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      introspection: true,
      driver: ApolloDriver,
      playground: true,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      buildSchemaOptions: {
        numberScalarMode: 'integer',
      },
    }),
    MongooseModule.forRoot('***REMOVED***', {
      autoIndex: true,
    }),
    EmceeModule,
    BattleModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
