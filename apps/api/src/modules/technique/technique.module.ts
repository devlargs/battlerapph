import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Technique, TechniqueSchema } from './technique.model';
import { TechniqueResolver } from './technique.resolver';
import { TechniqueService } from './technique.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Technique.name, schema: TechniqueSchema },
    ]),
  ],
  providers: [TechniqueService, TechniqueResolver],
  exports: [TechniqueService],
})
export class TechniqueModule {}
