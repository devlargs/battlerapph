import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { FilterInput } from 'src/types';
import { ResourceUpdateError } from 'src/types/errors';
import { UploadResult } from 'src/types/upload.type';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateList } from 'src/utils/paginateList';
import {
  validateFacebookUrl,
  validateInstagramUrl,
  validateWebsiteUrl,
  validateXUrl,
} from 'src/validators';
import { S3Service } from '../s3/s3.service';
import { CreateLeagueInput, UpdateLeagueInput } from './league.input';
import { League, LeagueDocument } from './league.model';
import { LeagueConnection } from './league.resolver';

@Injectable()
export class LeagueService {
  constructor(
    @InjectModel(League.name) private leagueModel: Model<LeagueDocument>,
    private readonly s3Service: S3Service,
    private readonly eventService: EventService,
  ) {}

  async create(input: CreateLeagueInput) {
    let uploadResult: UploadResult | null;

    input.facebook && validateFacebookUrl(input.facebook);
    input.instagram && validateInstagramUrl(input.instagram);
    input.twitter && validateXUrl(input.twitter);
    input.website && validateWebsiteUrl(input.website);

    if (input.image_source) {
      uploadResult = await this.s3Service.uploadFileFromUrl(
        input.image_source,
        'league',
        input.name,
      );
    }

    return createUniqueDocument(
      this.leagueModel,
      { ...input, ...(uploadResult ? uploadResult : {}) },
      'name',
      async () => {
        if (uploadResult.image) {
          await this.s3Service.deleteFile('league', uploadResult.image);
        }
      },
    );
  }

  getById(_id: string, select?: string[]) {
    return this.leagueModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  async getAllLeagues() {
    const leagues = await this.leagueModel
      .find()
      .select(['name'])
      .collation({ locale: 'en', strength: 1 })
      .sort({ name: 1 })
      .exec();
    return leagues;
  }

  delete(_id: string) {
    return this.leagueModel.deleteOne({ _id });
  }

  list(filters: FilterInput): Promise<LeagueConnection> {
    return paginateList(filters, this.leagueModel);
  }

  async update(input: UpdateLeagueInput, _id: string) {
    const currentLeague = await this.getById(_id, ['image']);

    const updatedData =
      await this.s3Service.transformUpdateInput<UpdateLeagueInput>(
        input,
        currentLeague.image,
        'league',
        input.name,
      );

    try {
      return this.leagueModel.findOneAndUpdate({ _id }, updatedData, {
        new: true,
      });
    } catch (ex) {
      if (updatedData) {
        await this.s3Service.deleteFile('league', updatedData.image);
      }
      throw new ResourceUpdateError('Failed to update league');
    }
  }
}
