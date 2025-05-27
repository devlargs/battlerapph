import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model, Schema as MongooseSchema } from 'mongoose';
import { FilterInput } from 'src/types';
import { DocumentStatus } from 'src/types/document-status.enum.type';
import { paginateList } from 'src/utils/paginateList';
import { CreateVerseInput, UpdateVerseInput } from './verse.input';
import { Verse, VerseDocument } from './verse.model';
import { VerseConnection } from './verse.resolver';

@Injectable()
export class VerseService {
  constructor(
    @InjectModel(Verse.name) private verseModel: Model<VerseDocument>,
  ) {}

  async create(input: CreateVerseInput, session?: ClientSession) {
    const response = new this.verseModel({ ...input });
    return response.save({ session });
  }

  getById(_id: MongooseSchema.Types.ObjectId, select?: string[]) {
    return this.verseModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  delete(_id: string, session?: ClientSession) {
    return this.verseModel.deleteOne({ _id }).session(session);
  }

  list(filters: FilterInput): Promise<VerseConnection> {
    return paginateList(filters, this.verseModel);
  }

  update(input: UpdateVerseInput, _id: MongooseSchema.Types.ObjectId) {
    return this.verseModel.findOneAndUpdate(
      { _id },
      { status: DocumentStatus.IN_PROGRESS, ...input },
      { new: true },
    );
  }

  async countDocuments(withImage?: boolean) {
    return this.verseModel.countDocuments({
      ...(withImage && { image: { $exists: true, $nin: [null, ''] } }),
    });
  }
}
