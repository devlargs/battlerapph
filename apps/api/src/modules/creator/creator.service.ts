import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';
import { FilterInput } from 'src/types';
import { ResourceNotFoundError } from 'src/types/errors';
import { paginateList } from 'src/utils/paginateList';
import { CreateCreatorInput, UpdateCreatorInput } from './creator.input';
import { Creator, CreatorDocument } from './creator.model';

@Injectable()
export class CreatorService {
  constructor(
    @InjectModel(Creator.name) private creatorModel: Model<CreatorDocument>,
  ) {}

  async create(input: CreateCreatorInput) {
    const response = new this.creatorModel(input);
    return response.save();
  }

  getById(_id: MongooseSchema.Types.ObjectId, select?: string[]) {
    return this.creatorModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  async delete(_id: MongooseSchema.Types.ObjectId) {
    const { deletedCount } = await this.creatorModel.deleteOne({ _id });
    return Boolean(deletedCount);
  }

  async list(filters: FilterInput) {
    return paginateList(filters, this.creatorModel);
  }

  async update(input: UpdateCreatorInput, _id: MongooseSchema.Types.ObjectId) {
    const currentCreator = await this.getById(_id);

    if (!currentCreator) {
      throw new ResourceNotFoundError('Creator not found');
    }

    return this.creatorModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }

  async countDocuments(withImage?: boolean) {
    return this.creatorModel.countDocuments({
      ...(withImage && { image: { $exists: true, $nin: [null, ''] } }),
    });
  }
}
