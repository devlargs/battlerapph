import { Module } from '@nestjs/common';
import { FeedbackModule as GraphQLFeedbackModule } from '../../modules/feedback/feedback.module';
import { FeedbackController } from './feedback.controller';

@Module({
  imports: [GraphQLFeedbackModule],
  controllers: [FeedbackController],
})
export class HttpFeedbackModule {}
