import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VerseGroupEntity, VerseGroupSchema } from './verse-group.model';
import { VerseGroupResolver } from './verse-group.resolver';
import { VerseGroupService } from './verse-group.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: VerseGroupEntity.name, schema: VerseGroupSchema },
    ]),
  ],
  providers: [VerseGroupService, VerseGroupResolver],
  exports: [VerseGroupService, MongooseModule],
})
export class VerseGroupModule {}
