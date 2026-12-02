import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommonModule } from '../common/common.module';
import { Judge, JudgeSchema } from './judge.model';
import { JudgeResolver } from './judge.resolver';
import { JudgeService } from './judge.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Judge.name, schema: JudgeSchema }]),
    CommonModule,
  ],
  providers: [JudgeService, JudgeResolver],
  exports: [JudgeService],
})
export class JudgeModule {}
