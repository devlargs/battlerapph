import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';
import { FilterInput } from 'src/types';
import { ResourceNotFoundError } from 'src/types/errors';
import { paginateList } from 'src/utils/paginateList';
import { paginateWithFilters } from 'src/utils/paginateWithFilters';
import { RoleService } from '../common/role/role.service';
import {
  CreateFeedbackInput,
  FeedbackFilterInput,
  UpdateFeedbackInput,
} from './feedback.input';
import { Feedback, FeedbackDocument } from './feedback.model';
import { FeedbackConnection } from './feedback.resolver';

@Injectable()
export class FeedbackService {
  constructor(
    @InjectModel(Feedback.name) private feedbackModel: Model<FeedbackDocument>,
    private roleService: RoleService,
  ) {}

  async create(
    input: CreateFeedbackInput,
    ipAddress: string,
  ): Promise<FeedbackDocument> {
    const feedback = new this.feedbackModel({
      ...input,
      ipAddress,
    });
    return feedback.save();
  }

  getById(
    _id: MongooseSchema.Types.ObjectId,
    select?: string[],
  ): Promise<FeedbackDocument | null> {
    return this.feedbackModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  async delete(
    _id: MongooseSchema.Types.ObjectId,
    userEmail: string,
  ): Promise<boolean> {
    const feedback = await this.getById(_id);

    if (!feedback) {
      throw new ResourceNotFoundError('Feedback not found');
    }

    const isSuperAdmin = await this.roleService.isSuperAdmin(userEmail);
    if (!isSuperAdmin) {
      throw new Error('You do not have permission to delete this feedback');
    }

    const { deletedCount } = await this.feedbackModel.deleteOne({ _id });
    return Boolean(deletedCount);
  }

  async list(filters: FilterInput): Promise<FeedbackConnection> {
    return paginateList(filters, this.feedbackModel);
  }

  async listWithFilters(
    filters: FeedbackFilterInput,
  ): Promise<FeedbackConnection> {
    return paginateWithFilters(this.feedbackModel, filters);
  }

  async update(
    input: UpdateFeedbackInput,
    _id: MongooseSchema.Types.ObjectId,
  ): Promise<FeedbackDocument | null> {
    const feedback = await this.getById(_id);

    if (!feedback) {
      throw new ResourceNotFoundError('Feedback not found');
    }

    return this.feedbackModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }

  async countDocuments(): Promise<number> {
    return this.feedbackModel.countDocuments();
  }

  async countByPage(page: string): Promise<number> {
    return this.feedbackModel.countDocuments({ page });
  }
}
