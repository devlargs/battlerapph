import { Module } from '@nestjs/common';
import { ContactModule as GraphQLContactModule } from '../../modules/contact/contact.module';
import { ContactController } from './contact.controller';

@Module({
  imports: [GraphQLContactModule],
  controllers: [ContactController],
})
export class HttpContactModule {}
