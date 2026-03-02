import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';
import { ResourceNotFoundError } from 'src/types/errors';
import { paginateWithFilters } from 'src/utils/paginateWithFilters';
import { Battle, BattleDocument } from '../battle/battle.model';
import { RecaptchaService } from '../common/recaptcha/recaptcha.service';
import { RoleService } from '../common/role/role.service';
import { Emcee, EmceeDocument } from '../emcee/emcee.model';
import { League, LeagueDocument } from '../league/league.model';
import { Location, LocationDocument } from '../location/location.model';
import {
  CreateFeedbackInput,
  FeedbackFilterInput,
  UpdateFeedbackInput,
} from './feedback.input';
import {
  Feedback,
  FeedbackDocument,
  FeedbackPage,
  FeedbackStatus,
} from './feedback.model';
import {
  FeedbackConnection,
  FeedbackSuccessResponse,
} from './feedback.resolver';

@Injectable()
export class FeedbackService {
  constructor(
    @InjectModel(Feedback.name) private feedbackModel: Model<FeedbackDocument>,
    @InjectModel(Battle.name) private battleModel: Model<BattleDocument>,
    @InjectModel(Emcee.name) private emceeModel: Model<EmceeDocument>,
    @InjectModel(League.name) private leagueModel: Model<LeagueDocument>,
    @InjectModel(Location.name) private locationModel: Model<LocationDocument>,
    private roleService: RoleService,
    private recaptchaService: RecaptchaService,
  ) {}

  async create(
    input: CreateFeedbackInput,
    ipAddress: string,
  ): Promise<FeedbackSuccessResponse> {
    const isCaptchaValid = await this.recaptchaService.verifyToken(
      input.captchaToken,
    );
    if (!isCaptchaValid) {
      throw new BadRequestException('Invalid captcha token');
    }

    try {
      // Remove captchaToken from input before saving
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { captchaToken, ...feedbackData } = input;

      const feedback = new this.feedbackModel({
        ...feedbackData,
        ipAddress,
      });
      await feedback.save();
      return { success: true };
    } catch {
      return { success: false };
    }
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

  getByUserId(userId: string): Promise<FeedbackDocument[]> {
    return this.feedbackModel
      .find({ createdBy: userId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async getUserFeedbackWithSlugs(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: FeedbackDocument[];
    pageInfo: {
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      totalCount: number;
      totalPages: number;
      currentPage: number;
    };
  }> {
    const skip = (page - 1) * limit;

    // Get total count
    const total = await this.feedbackModel.countDocuments({
      createdBy: userId,
    });

    // Get paginated feedback
    const feedbackList = await this.feedbackModel
      .find({ createdBy: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();

    // Resolve slugs for each feedback item
    const feedbackWithSlugs = await Promise.all(
      feedbackList.map(async (feedback) => {
        const feedbackObj = feedback.toObject();

        if (feedback.pageId) {
          try {
            const slug = await this.getSlugByPageAndId(
              feedback.page,
              feedback.pageId,
            );
            if (slug) {
              feedbackObj.slug = slug;
            }
          } catch (error) {
            console.warn(
              `Slug not found for feedback ${feedback._id}:`,
              error.message,
            );
          }
        }

        return feedbackObj;
      }),
    );

    const totalPages = Math.ceil(total / limit);

    return {
      data: feedbackWithSlugs,
      pageInfo: {
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
        totalCount: total,
        totalPages,
        currentPage: page,
      },
    };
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

  async list(filters: FeedbackFilterInput): Promise<FeedbackConnection> {
    // Transform enum-based filters into StringFilterInput-like structure
    // without changing buildStringFieldQuery
    type StringEqualsFilter = { equals: string };
    interface FeedbackListQueryFilters {
      page?: number;
      limit?: number;
      sortBy?: 'page' | 'pageId' | 'createdAt' | 'content' | 'status';
      sortOrder?: 'asc' | 'desc';
      status?: StringEqualsFilter;
    }

    const queryFilters: FeedbackListQueryFilters = {
      page: filters?.page,
      limit: filters?.limit,
      sortBy: filters?.sortBy,
      sortOrder: filters?.sortOrder,
      ...(filters?.status && {
        status: { equals: filters.status },
      }),
    };

    return paginateWithFilters(this.feedbackModel, queryFilters);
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

  async updateStatus(
    status: FeedbackStatus,
    _id: MongooseSchema.Types.ObjectId,
    updatedBy?: string,
  ): Promise<FeedbackDocument | null> {
    const feedback = await this.getById(_id);

    if (!feedback) {
      throw new ResourceNotFoundError('Feedback not found');
    }

    return this.feedbackModel.findOneAndUpdate(
      { _id },
      { status, updatedBy },
      { new: true },
    );
  }

  async getPreviousEdits(
    pageId: string,
  ): Promise<{ id: string; username: string }[]> {
    // TODO - check this one, it seems like its not working correctly
    const results = await this.feedbackModel
      .find({ pageId, status: FeedbackStatus.APPROVED })
      .sort({ createdAt: -1 })
      .skip(1)
      .limit(50)
      .populate('updatedBy', '_id username')
      .exec();

    const seen = new Set<string>();
    const unique: { id: string; username: string }[] = [];

    for (const f of results) {
      if (!f.updatedBy) continue;
      const user = f.updatedBy as unknown as { _id: string; username: string };
      if (!seen.has(user._id)) {
        seen.add(user._id);
        unique.push({ id: user._id, username: user.username });
      }
      if (unique.length === 3) break;
    }

    return unique;
  }

  async countDocuments(): Promise<number> {
    return this.feedbackModel.countDocuments();
  }

  async countByPage(page: string): Promise<number> {
    return this.feedbackModel.countDocuments({ page });
  }

  async getSlugByPageAndId(
    page: FeedbackPage,
    pageId: string,
  ): Promise<string | null> {
    let model: Model<any>;

    switch (page) {
      case FeedbackPage.BATTLE:
        model = this.battleModel;
        break;
      case FeedbackPage.EMCEE:
        model = this.emceeModel;
        break;
      case FeedbackPage.LEAGUE:
        model = this.leagueModel;
        break;
      case FeedbackPage.LOCATION:
        model = this.locationModel;
        break;
      case FeedbackPage.VERSE:
        // For verse, we might need to check if it's a battle verse or emcee verse
        // For now, let's assume it's a battle verse
        model = this.battleModel;
        break;
      default:
        return null;
    }

    const document = await model.findById(pageId).select('slug').exec();
    return document?.slug || null;
  }
}
