import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';
import { FilterInput } from 'src/types';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateList } from 'src/utils/paginateList';
import { CreateVerseInput, UpdateVerseInput } from './verse.input';
import { Verse, VerseDocument } from './verse.model';
import { VerseConnection } from './verse.resolver';

@Injectable()
export class VerseService {
  constructor(
    @InjectModel(Verse.name) private verseModel: Model<VerseDocument>,
  ) {}

  async create(input: CreateVerseInput) {
    return createUniqueDocument(this.verseModel, input, 'name');
  }

  getById(_id: MongooseSchema.Types.ObjectId, select?: string[]) {
    return this.verseModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId) {
    return this.verseModel.deleteOne({ _id });
  }

  list(filters: FilterInput): Promise<VerseConnection> {
    return paginateList(filters, this.verseModel);
  }

  update(input: UpdateVerseInput, _id: MongooseSchema.Types.ObjectId) {
    return this.verseModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }
}
