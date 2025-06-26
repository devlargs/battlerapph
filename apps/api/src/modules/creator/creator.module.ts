import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Creator, CreatorSchema } from './creator.model';
import { CreatorResolver } from './creator.resolver';
import { CreatorService } from './creator.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Creator.name, schema: CreatorSchema }]),
  ],
  providers: [CreatorService, CreatorResolver],
  exports: [CreatorService],
})
export class CreatorModule {}
