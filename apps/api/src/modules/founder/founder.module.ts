import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Founder, FounderSchema } from './founder.model';
import { FounderResolver } from './founder.resolver';
import { FounderService } from './founder.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Founder.name, schema: FounderSchema }]),
  ],
  providers: [FounderResolver, FounderService],
  exports: [FounderService],
})
export class FounderModule {}
