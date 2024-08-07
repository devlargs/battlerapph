import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Emcee, EmceeSchema } from './emcee.model';
import { EmceeService } from './emcee.service';
import { EmceeResolver } from './emcee.resolver';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Emcee.name, schema: EmceeSchema }]),
  ],
  providers: [EmceeService, EmceeResolver],
})
export class EmceeModule {}
