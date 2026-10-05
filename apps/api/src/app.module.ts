import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { GraphQLModule } from '@nestjs/graphql';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerModule } from '@nestjs/throttler';
import 'dotenv/config';
import { join } from 'path';
import { CustomThrottlerGuard } from './guards/custom-throttler.guard';

// HTTP Modules
import { HttpAnnotationsModule } from './http/annotations/annotations.module';
import { HttpAuthModule } from './http/auth/auth.module';
import { HttpBattleModule } from './http/battles/battles.module';
import { HttpContactModule } from './http/contact/contact.module';
import { HttpFeedbackModule } from './http/feedback/feedback.module';
import { HttpLeagueModule } from './http/league/league.module';
import { HttpStatsModule } from './http/stats/stats.module';
import { HttpUserModule } from './http/user/user.module';

// GraphQL Modules
import { FileUploadModule } from './http/file-upload/file-upload.module';
import { AuthModule } from './modules/auth/auth.module';
import { BattleRecordModule } from './modules/battle-record/battle-record.module';
import { BattleModule } from './modules/battle/battle.module';
import { CommonModule } from './modules/common/common.module';
import { ContactModule } from './modules/contact/contact.module';
import { CreatorModule } from './modules/creator/creator.module';
import { DevStatsModule } from './modules/dev-stats/dev-stats.module';
import { EmceeModule } from './modules/emcee/emcee.module';
import { EventModule } from './modules/event/event.module';
import { FeedbackModule } from './modules/feedback/feedback.module';
import { FeaturedBattleModule } from './modules/featured-battle/featured-battle.module';
import { FounderModule } from './modules/founder/founder.module';
import { JudgeModule } from './modules/judge/judge.module';
import { LeagueModule } from './modules/league/league.module';
import { LineAnnotationModule } from './modules/line-annotation/line-annotation.module';
import { LocationModule } from './modules/location/location.module';
import { ReppinModule } from './modules/reppin/reppin.module';
import { S3Module } from './modules/s3/s3.module';
import { SiteSettingsModule } from './modules/site-settings/site-settings.module';
import { TechniqueModule } from './modules/technique/technique.module';
import { UserModule } from './modules/user/user.module';
import { VerseGroupModule } from './modules/verse-group/verse-group.module';
import { VerseReferenceModule } from './modules/verse-reference/verse-reference.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        // Default for public reads; sensitive routes override via @Throttle
        ttl: 60000, // Time to live: 60 seconds
        limit: 100, // Max 100 requests per ttl window
      },
    ]),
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
    MongooseModule.forRoot(process.env.MONGO_CONNECTION_URI),
    CommonModule,
    AuthModule,
    BattleModule,
    ContactModule,
    CreatorModule,
    DevStatsModule,
    EmceeModule,
    EventModule,
    FeedbackModule,
    FeaturedBattleModule,
    FounderModule,
    FileUploadModule,
    LeagueModule,
    LocationModule,
    ReppinModule,
    JudgeModule,
    LineAnnotationModule,
    S3Module,
    SiteSettingsModule,
    TechniqueModule,
    UserModule,
    BattleRecordModule,
    VerseGroupModule,
    VerseReferenceModule,
    HttpAuthModule,
    HttpAnnotationsModule,
    HttpBattleModule,
    HttpContactModule,
    HttpFeedbackModule,
    HttpLeagueModule,
    HttpStatsModule,
    HttpUserModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: CustomThrottlerGuard,
    },
  ],
})
export class AppModule {}
