import { HttpService } from '@nestjs/axios';
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { getConnectionToken, InjectModel } from '@nestjs/mongoose';
import {
  ClientSession,
  Connection,
  Model,
  Schema as MongooseSchema,
} from 'mongoose';
import {
  FileOperationError,
  ForbiddenError,
  ResourceCreationError,
  ResourceNotFoundError,
  ResourceUpdateError,
  ValidationError,
} from 'src/types/errors';
import { RoleService } from '../common/role/role.service';

import FormData from 'form-data';
import * as fs from 'fs';
import { extractYouTubeVideoID, getYoutubeThumbnail } from 'largs-utils';
import { firstValueFrom } from 'rxjs';
import { PREFIXES } from 'src/constants/prefixes';
import { UploadResult } from 'src/types/upload.type';
import { buildStringFieldQuery } from 'src/utils/buildStringFieldQuery';
import { fetchYoutubeStats } from 'src/utils/fetchYoutubeStats';
import {
  buildTextSearchQuery,
  calculateRelevanceScore,
  cleanSearchText,
  findMatchingParagraph,
} from 'src/utils/searchTextPreprocessor';
import { youtubeToMp3Download } from 'src/utils/youtubeToMp3Download';
import { CreateBattleRecordInput } from '../battle-record/battle-record.input';
import { BattleRecordService } from '../battle-record/battle-record.service';
import { Event, EventDocument } from '../event/event.model';
import { EventService } from '../event/event.service';
import { JudgeService } from '../judge/judge.service';
import { League, LeagueDocument } from '../league/league.model';
import { S3Service } from '../s3/s3.service';
import { BattleType, VerseStatus } from './battle.enum';
import {
  BattleFilterInput,
  CreateBattleInput,
  UpdateBattleInput,
  UpdateBattleJudgesInput,
  UpdateYoutubeViewsInput,
} from './battle.input';
import { IBattleServiceHelpers } from './battle.interface';
import { Battle, BattleDocument } from './battle.model';
import { BattleConnection } from './battle.resolver';
import { YoutubeViews, YoutubeViewsDocument } from './youtube-views.model';

@Injectable()
export class BattleService implements IBattleServiceHelpers {
  constructor(
    @InjectModel(Battle.name) private battleModel: Model<BattleDocument>,
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(League.name) private leagueModel: Model<LeagueDocument>,
    @InjectModel(YoutubeViews.name)
    private youtubeViewsModel: Model<YoutubeViewsDocument>,
    private s3Service: S3Service,
    private battleRecordService: BattleRecordService,
    @Inject(forwardRef(() => EventService))
    private eventService: EventService,
    @Inject(getConnectionToken()) private connection: Connection,
    private roleService: RoleService,
    private judgeService: JudgeService,
    private httpService: HttpService,
  ) {}

  private validateInput(input: CreateBattleInput | UpdateBattleInput) {
    if (!input.promo && (!input.winners || input.winners.length === 0)) {
      throw new ValidationError(
        'Winners must be provided when promo is not true',
      );
    }

    switch (input.type) {
      case BattleType.ONE_VS_ONE:
        if (input.emcees.length !== 2) {
          throw new ValidationError('1 on 1 battle must have exactly 2 emcees');
        }
        break;
      case BattleType.TWO_VS_TWO:
        if (input.emcees.length !== 4) {
          throw new ValidationError('2 on 2 battle must have exactly 4 emcees');
        }
        break;
      case BattleType.THREE_VS_THREE:
        if (input.emcees.length !== 6) {
          throw new ValidationError('3 on 3 battle must have exactly 6 emcees');
        }
        break;
      case BattleType.FIVE_VS_FIVE:
        if (input.emcees.length !== 10) {
          throw new ValidationError(
            '5 on 5 battle must have exactly 10 emcees',
          );
        }
        break;
      case BattleType.ROYAL_RUMBLE:
        if (input.emcees.length !== 5) {
          throw new ValidationError('Royal Rumble must have exactly 5 emcees');
        }
        break;
    }

    if (!input.promo && input.winners) {
      switch (input.type) {
        case BattleType.ONE_VS_ONE:
          if (input.winners.length !== 1) {
            throw new ValidationError(
              '1 on 1 battle must have exactly 1 winner',
            );
          }
          break;
        case BattleType.TWO_VS_TWO:
          if (input.winners.length !== 2) {
            throw new ValidationError(
              '2 on 2 battle must have exactly 2 winners',
            );
          }
          break;
        case BattleType.THREE_VS_THREE:
          if (input.winners.length !== 3) {
            throw new ValidationError(
              '3 on 3 battle must have exactly 3 winners',
            );
          }
          break;
        case BattleType.FIVE_VS_FIVE:
          if (input.winners.length !== 5) {
            throw new ValidationError(
              '5 on 5 battle must have exactly 5 winners',
            );
          }
          break;
        case BattleType.ROYAL_RUMBLE:
          if (input.winners.length !== 1) {
            throw new ValidationError(
              'Royal Rumble must have exactly 1 winner',
            );
          }
          break;
      }

      const invalidWinners = input.winners.filter(
        (winnerId) => !input.emcees.includes(winnerId),
      );
      if (invalidWinners.length > 0) {
        throw new ValidationError(
          `Invalid winners: ${invalidWinners.join(
            ', ',
          )}. All winners must be included in the emcees array`,
        );
      }
    }

    if (input.promo && input.winners.length > 0) {
      throw new ValidationError('Promo battles cannot have winners');
    }

    if (input.event && !input.event.startsWith(PREFIXES.event)) {
      throw new ValidationError(
        `Invalid event ID: ${input.event}. Event IDs must start with '${PREFIXES.event}'`,
      );
    }

    if (input.emcees && input.emcees.length > 0) {
      const invalidEmcee = input.emcees.find(
        (emceeId) => !emceeId.startsWith(PREFIXES.emcee),
      );
      if (invalidEmcee) {
        throw new ValidationError(
          `Invalid emcee ID: ${invalidEmcee}. Emcee IDs must start with '${PREFIXES.emcee}'`,
        );
      }
    }

    if (input.youtubeVideoUrls && input.youtubeVideoUrls.length > 0) {
      input.youtubeVideoUrls.forEach((url) => {
        if (!url.startsWith('https://www.youtube.com/watch?v=')) {
          throw new ValidationError('Invalid YouTube video URL');
        }
      });
    }
  }

  async create(input: CreateBattleInput, createdBy: string) {
    if (!input.youtubeVideoUrls.length) {
      throw new ValidationError('YouTube video URLs are required');
    }

    this.validateInput(input);
    let uploadResult: UploadResult | null;

    const session = await this.connection.startSession();
    session.startTransaction();

    const isExisting = await this.battleModel
      .findOne({
        name: { $regex: input.name.trim().toLowerCase(), $options: 'i' },
      })
      .session(session);

    if (isExisting) {
      await session.abortTransaction();
      session.endSession();
      throw new ValidationError(`${input.name} is already existing`);
    }

    try {
      const firstYoutubeVideo = input.youtubeVideoUrls[0];
      const youtubeVideoId = extractYouTubeVideoID(firstYoutubeVideo);
      if (!youtubeVideoId) {
        throw new ValidationError('Invalid YouTube video URL');
      }
      const thumbnail = getYoutubeThumbnail(youtubeVideoId);

      // Generate thumbnail and upload to S3
      uploadResult = await this.s3Service.uploadFileFromUrl(
        thumbnail,
        'battle',
        input.name,
        true,
      );

      // Fetch YouTube statistics from ALL videos and sum them up
      const statsPromises = input.youtubeVideoUrls.map(async (url) => {
        const videoId = extractYouTubeVideoID(url);
        return videoId
          ? fetchYoutubeStats(videoId, this.httpService)
          : { views: 0, likes: 0 };
      });
      const allStats = await Promise.all(statsPromises);
      const totalViews = allStats.reduce((sum, stat) => sum + stat.views, 0);
      const totalLikes = allStats.reduce((sum, stat) => sum + stat.likes, 0);

      const battle = new this.battleModel({
        ...input,
        ...uploadResult,
        createdBy,
        youtubeViews: totalViews,
        youtubeLikes: totalLikes,
      });

      await battle.save({ session });

      // Create Battle Records
      if (!input.promo && input.winners) {
        const event = await this.eventService.getById(
          input.event,
          ['league'],
          session,
        );

        if (!event) {
          throw new ValidationError('Event not found');
        }

        const battleRecords: CreateBattleRecordInput[] = input.emcees.map(
          (emceeId) => ({
            participantId: emceeId,
            battleId: battle._id.toString(),
            leagueId: event.league.toString(),
            battleType: input.type,
            winner: input.winners.includes(emceeId),
          }),
        );

        await this.battleRecordService.createMany(battleRecords, session);
      }

      await session.commitTransaction();

      return battle;
    } catch (error) {
      if (uploadResult?.image) {
        await this.s3Service.deleteFile('battle', uploadResult.image);
      }

      await session.abortTransaction();

      throw new ResourceCreationError(
        `Failed to create battle: ${error.message}`,
      );
    } finally {
      session.endSession();
    }
  }

  getById(_id: string, select?: string[], session?: ClientSession) {
    return this.battleModel
      .findById(_id)
      .select(select || '')
      .session(session)
      .exec();
  }

  async delete(_id: string, userEmail: string) {
    const isSuperAdmin = await this.roleService.isSuperAdmin(userEmail);
    if (!isSuperAdmin) {
      throw new ForbiddenError(
        'You do not have permission to delete this battle',
      );
    }

    const session = await this.connection.startSession();
    session.startTransaction();

    try {
      const battle = await this.getById(_id, ['image'], session);
      if (!battle) {
        throw new ValidationError('Battle not found');
      }

      // Delete associated battle records
      await this.battleRecordService.deleteByBattleId(_id.toString(), session);

      const data = await this.battleModel.deleteOne({ _id }).session(session);

      await this.s3Service.deleteFile('battle', battle.image);

      await session.commitTransaction();
      return Boolean(data.deletedCount);
    } catch (error) {
      await session.abortTransaction();
      if (
        error instanceof ValidationError ||
        error instanceof FileOperationError
      ) {
        throw error;
      }
      throw new ValidationError(`Failed to delete battle: ${error.message}`);
    } finally {
      session.endSession();
    }
  }

  async list(filters: BattleFilterInput): Promise<BattleConnection> {
    // Handle verse search separately for better performance and relevance
    if (filters?.verseSearch) {
      return this.searchBattlesByVerse(filters, undefined);
    }

    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const skip = (page - 1) * limit;

    // Build base query, translating league name filter to event IDs when provided
    let query: Record<string, any> = {};

    if (filters?.league) {
      const filtersWithoutLeague: Record<string, any> = { ...filters };
      delete filtersWithoutLeague.league;
      delete filtersWithoutLeague.status;

      query = buildStringFieldQuery(filtersWithoutLeague);

      // Find events by league ID
      const events = await this.eventModel
        .find({ league: filters.league })
        .select('_id')
        .exec();

      if (!events || events.length === 0) {
        return {
          edges: [],
          pageInfo: {
            hasNextPage: false,
            hasPreviousPage: page > 1,
            totalPages: 0,
            totalCount: 0,
            currentPage: page,
          },
        };
      }

      const eventIds = events.map((e) => e._id);
      query.event = { $in: eventIds };
    } else {
      const filtersWithoutStatus: Record<string, any> = { ...filters };
      delete filtersWithoutStatus.status;
      query = filtersWithoutStatus
        ? buildStringFieldQuery(filtersWithoutStatus)
        : {};
    }

    // Add status filter if provided
    if (filters?.status) {
      query.status = filters.status;
    }

    const sortField = filters?.sortBy || Object.keys(query)[0];
    const sortDirection: 1 | -1 = filters?.sortOrder === 'desc' ? -1 : 1;

    const sort: Record<string, 1 | -1> = sortField
      ? { [sortField]: sortDirection }
      : { createdAt: -1 };

    const [docs, totalCount] = await Promise.all([
      this.battleModel
        .find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .collation({ locale: 'en', strength: 2 })
        .exec(),
      this.battleModel.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      edges: docs.map((node) => ({ node })),
      pageInfo: {
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
        totalPages,
        totalCount,
        currentPage: page,
      },
    };
  }

  /**
   * Search battles by verse content with typo tolerance and relevance scoring
   */
  async searchBattlesByVerse(
    filters: BattleFilterInput,
    ipAddress?: string,
  ): Promise<BattleConnection> {
    const { verseSearch, page = 1, limit = 10 } = filters;

    if (!verseSearch) {
      throw new ValidationError('Verse search text is required');
    }

    // Log IP address for tracking verse searches
    console.log(
      `[SEARCH_VERSE] Query: "${verseSearch}", IP: ${ipAddress || 'unknown'}`,
    );

    // compute pagination indices later after filtering

    // Build text search query with expanded terms for typo tolerance
    const textSearchQuery = buildTextSearchQuery(verseSearch);

    // Create aggregation pipeline for text search with scoring
    // Note: defer pagination until after we filter by <p> match to avoid empty pages
    const pipeline: any[] = [
      {
        $match: {
          ...textSearchQuery,
          verse: { $exists: true, $ne: null }, // Only battles with verses
          status: VerseStatus.PUBLISHED, // Only published battles
        },
      },
      {
        $addFields: {
          relevanceScore: { $meta: 'textScore' },
        },
      },
      {
        $sort: {
          relevanceScore: -1, // Sort by relevance score (descending)
          createdAt: -1, // Secondary sort by creation date
        },
      },
      // limit to a reasonable number to process in app layer (then paginate after filtering)
      { $limit: Math.max(limit * page * 3, 100) },
    ];

    const docs = await this.battleModel.aggregate(pipeline).exec();

    // Calculate enhanced relevance scores and extract the matching <p>..</p>
    const searchText = cleanSearchText(verseSearch);
    const paragraphRegex = /<p>([\s\S]*?)<\/p>/gi;

    let enhancedDocsAll = docs
      .map((doc: any) => {
        const enhancedScore = calculateRelevanceScore(
          verseSearch,
          doc.verseClean || doc.verse || '',
          doc.relevanceScore,
        );

        let matchedParagraph: string | null = null;
        if (typeof doc.verse === 'string' && doc.verse.length > 0) {
          const paragraphs = [...doc.verse.matchAll(paragraphRegex)].map(
            (m) => m[0],
          );
          for (const p of paragraphs) {
            const pClean = cleanSearchText(p);
            if (pClean.includes(searchText)) {
              matchedParagraph = p;
              break;
            }
          }
          // If not found exactly, try fuzzy
          if (!matchedParagraph) {
            matchedParagraph = findMatchingParagraph(verseSearch, doc.verse);
          }
        }

        return {
          ...doc,
          relevanceScore: enhancedScore,
          matchedParagraph,
        };
      })
      .filter((d: any) => Boolean(d.matchedParagraph));

    // Fallback: If no $text results matched, try regex on verseClean
    if (enhancedDocsAll.length === 0) {
      const regexDocs = await this.battleModel
        .find({
          verseClean: { $regex: cleanSearchText(verseSearch), $options: 'i' },
          status: VerseStatus.PUBLISHED, // Only published battles
        })
        .limit(limit * 5)
        .exec();

      enhancedDocsAll = regexDocs
        .map((doc: any) => {
          const matchedParagraph = findMatchingParagraph(
            verseSearch,
            doc.verse || '',
          );
          return matchedParagraph
            ? {
                ...(doc.toObject?.() ?? doc),
                matchedParagraph,
                relevanceScore: 0,
              }
            : null;
        })
        .filter(Boolean) as any[];
    }

    // Paginate AFTER filtering by paragraph match
    const totalCount = enhancedDocsAll.length;
    const totalPages = Math.ceil(totalCount / limit) || 1;
    const start = (page - 1) * limit;
    const end = start + limit;
    const enhancedDocs = enhancedDocsAll.slice(start, end);

    return {
      edges: enhancedDocs.map((node) => ({ node })),
      pageInfo: {
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
        totalPages,
        totalCount,
        currentPage: page,
      },
    };
  }

  private validateUpdateInput(input: UpdateBattleInput) {
    if (input.youtubeVideoUrls && input.youtubeVideoUrls.length > 0) {
      input.youtubeVideoUrls.forEach((url) => {
        if (!url.startsWith('https://www.youtube.com/watch?v=')) {
          throw new ValidationError('Invalid YouTube video URL');
        }
      });
    }

    // Validate promo battle rules
    if (input.promo === true && input.winners && input.winners.length > 0) {
      throw new ValidationError('Promo battles cannot have winners');
    }

    // Validate non-promo battle rules
    if (
      input.promo === false &&
      (!input.winners || input.winners.length === 0)
    ) {
      throw new ValidationError(
        'Winners must be provided when promo is not true',
      );
    }

    // Validate battle type constraints for winners
    if (
      input.type &&
      input.winners &&
      input.winners.length > 0 &&
      input.emcees
    ) {
      switch (input.type) {
        case BattleType.ONE_VS_ONE:
          if (input.winners.length !== 1) {
            throw new ValidationError(
              '1 on 1 battle must have exactly 1 winner',
            );
          }
          break;
        case BattleType.TWO_VS_TWO:
          if (input.winners.length !== 2) {
            throw new ValidationError(
              '2 on 2 battle must have exactly 2 winners',
            );
          }
          break;
        case BattleType.THREE_VS_THREE:
          if (input.winners.length !== 3) {
            throw new ValidationError(
              '3 on 3 battle must have exactly 3 winners',
            );
          }
          break;
        case BattleType.FIVE_VS_FIVE:
          if (input.winners.length !== 5) {
            throw new ValidationError(
              '5 on 5 battle must have exactly 5 winners',
            );
          }
          break;
        case BattleType.ROYAL_RUMBLE:
          if (input.winners.length !== 1) {
            throw new ValidationError(
              'Royal Rumble must have exactly 1 winner',
            );
          }
          break;
      }

      // Validate that all winners are included in emcees
      const invalidWinners = input.winners.filter(
        (winnerId) => !input.emcees.includes(winnerId),
      );
      if (invalidWinners.length > 0) {
        throw new ValidationError(
          `Invalid winners: ${invalidWinners.join(
            ', ',
          )}. All winners must be included in the emcees array`,
        );
      }
    }

    // Validate emcee IDs format
    if (input.emcees && input.emcees.length > 0) {
      const invalidEmcee = input.emcees.find(
        (emceeId) => !emceeId.startsWith(PREFIXES.emcee),
      );
      if (invalidEmcee) {
        throw new ValidationError(
          `Invalid emcee ID: ${invalidEmcee}. Emcee IDs must start with '${PREFIXES.emcee}'`,
        );
      }
    }

    // Validate event ID format
    if (input.event && !input.event.startsWith(PREFIXES.event)) {
      throw new ValidationError(
        `Invalid event ID: ${input.event}. Event IDs must start with '${PREFIXES.event}'`,
      );
    }
  }

  async update(input: UpdateBattleInput, _id: string, updatedBy: string) {
    this.validateUpdateInput(input);
    let uploadResult: UploadResult | null;

    const session = await this.connection.startSession();
    session.startTransaction();

    const existingBattle = await this.getById(
      _id,
      [
        'image',
        'name',
        'emcees',
        'winners',
        'type',
        'promo',
        'event',
        'youtubeVideoUrls',
      ],
      session,
    );

    if (!existingBattle) {
      throw new ValidationError('Battle not found');
    }

    // Validate business rules against existing data for partial updates
    const updatedPromo =
      input.promo !== undefined ? input.promo : existingBattle.promo;
    const updatedWinners =
      input.winners !== undefined
        ? input.winners
        : existingBattle.winners?.map((winner) =>
            typeof winner === 'string' ? winner : winner._id,
          ) || [];
    const updatedType = input.type || existingBattle.type;
    const updatedEmcees =
      input.emcees ||
      existingBattle.emcees.map((emcee) =>
        typeof emcee === 'string' ? emcee : emcee._id,
      );

    // Validate promo battle rules against final state
    if (updatedPromo === true && updatedWinners && updatedWinners.length > 0) {
      throw new ValidationError('Promo battles cannot have winners');
    }

    // Validate non-promo battle rules against final state
    if (
      updatedPromo === false &&
      (!updatedWinners || updatedWinners.length === 0)
    ) {
      throw new ValidationError(
        'Winners must be provided when promo is not true',
      );
    }

    // Validate battle type constraints for winners against final state
    if (updatedWinners && updatedWinners.length > 0) {
      switch (updatedType) {
        case BattleType.ONE_VS_ONE:
          if (updatedWinners.length !== 1) {
            throw new ValidationError(
              '1 on 1 battle must have exactly 1 winner',
            );
          }
          break;
        case BattleType.TWO_VS_TWO:
          if (updatedWinners.length !== 2) {
            throw new ValidationError(
              '2 on 2 battle must have exactly 2 winners',
            );
          }
          break;
        case BattleType.THREE_VS_THREE:
          if (updatedWinners.length !== 3) {
            throw new ValidationError(
              '3 on 3 battle must have exactly 3 winners',
            );
          }
          break;
        case BattleType.FIVE_VS_FIVE:
          if (updatedWinners.length !== 5) {
            throw new ValidationError(
              '5 on 5 battle must have exactly 5 winners',
            );
          }
          break;
        case BattleType.ROYAL_RUMBLE:
          if (updatedWinners.length !== 1) {
            throw new ValidationError(
              'Royal Rumble must have exactly 1 winner',
            );
          }
          break;
      }

      // Validate that all winners are included in emcees
      const invalidWinners = updatedWinners.filter(
        (winnerId) => !updatedEmcees.includes(winnerId),
      );
      if (invalidWinners.length > 0) {
        throw new ValidationError(
          `Invalid winners: ${invalidWinners.join(
            ', ',
          )}. All winners must be included in the emcees array`,
        );
      }
    }

    try {
      const [newYoutubeUrl] = input.youtubeVideoUrls || [];
      const [existingYoutubeUrl] = existingBattle.youtubeVideoUrls || [];

      const hasNewYoutubeUrls = !!newYoutubeUrl;

      if (hasNewYoutubeUrls) {
        const isSameVideo = newYoutubeUrl === existingYoutubeUrl;
        if (!isSameVideo) {
          const youtubeVideoId = extractYouTubeVideoID(newYoutubeUrl);
          if (!youtubeVideoId) {
            throw new ValidationError('Invalid YouTube video URL');
          }
          const thumbnail = getYoutubeThumbnail(youtubeVideoId);

          await this.s3Service.deleteFile('battle', existingBattle.image);

          try {
            uploadResult = await this.s3Service.uploadFileFromUrl(
              thumbnail,
              'battle',
              input.name || existingBattle.name,
            );
          } catch (error) {
            throw new FileOperationError(
              `Failed to upload new battle thumbnail: ${error.message}`,
            );
          }

          input.image = uploadResult.image;
          input.imageBlurHash = uploadResult.imageBlurHash;

          // Refresh YouTube statistics on URL change - sum ALL videos
          const statsPromises = input.youtubeVideoUrls.map(async (url) => {
            const videoId = extractYouTubeVideoID(url);
            return videoId
              ? fetchYoutubeStats(videoId, this.httpService)
              : { views: 0, likes: 0 };
          });
          const allStats = await Promise.all(statsPromises);
          const totalViews = allStats.reduce(
            (sum, stat) => sum + stat.views,
            0,
          );
          const totalLikes = allStats.reduce(
            (sum, stat) => sum + stat.likes,
            0,
          );

          input as any;
          (input as any).youtubeViews = totalViews;
          (input as any).youtubeLikes = totalLikes;
        }
      }

      const updatedBattle = await this.battleModel.findOneAndUpdate(
        { _id },
        {
          ...input,
          name: input.name || existingBattle.name,
          ...uploadResult,
          updatedBy,
        },
        { new: true, session },
      );

      if (
        (input.winners || input.emcees) &&
        (JSON.stringify(input.winners) !==
          JSON.stringify(existingBattle.winners) ||
          JSON.stringify(input.emcees) !==
            JSON.stringify(existingBattle.emcees))
      ) {
        // Delete existing battle records
        await this.battleRecordService.deleteByBattleId(_id, session);

        // Get the event to get the league ID
        const event = await this.eventService.getById(
          input.event || existingBattle.event.toString(),
          undefined,
          session,
        );
        if (!event) {
          throw new ValidationError('Event not found');
        }

        // Create new battle records
        const battleRecords: CreateBattleRecordInput[] = (
          input.emcees || existingBattle.emcees
        ).map((emceeId) => ({
          participantId: emceeId,
          battleId: _id,
          leagueId: event.league.toString(),
          battleType: input.type || existingBattle.type,
          winner: (input.winners || existingBattle.winners).includes(emceeId),
        }));

        await this.battleRecordService.createMany(battleRecords, session);
      }

      await session.commitTransaction();
      return updatedBattle;
    } catch (error) {
      if (uploadResult?.image) {
        await this.s3Service.deleteFile('battle', uploadResult.image);
      }

      if (error.message.includes('E11000 duplicate key error collection')) {
        throw new ResourceUpdateError(`${input.name} is already existing`);
      }

      await session.abortTransaction();
      throw new ResourceUpdateError(
        `Failed to update battle: ${error.message}`,
      );
    } finally {
      session.endSession();
    }
  }

  async countDocuments(withImage?: boolean) {
    return this.battleModel.countDocuments({
      ...(withImage && { image: { $exists: true, $nin: [null, ''] } }),
    });
  }

  // CUSTOM QUERIES
  async emceeHasBattle(emcees: MongooseSchema.Types.ObjectId) {
    const hasBattle = await this.battleModel.find({ emcees }).countDocuments();
    return Boolean(hasBattle);
  }

  async eventHasBattle(event: string) {
    const isInBattle = await this.battleModel.find({ event }).countDocuments();
    return Boolean(isInBattle);
  }

  async getBattlesByEmcee(emcees: string) {
    // TODO - sort by event.date
    return this.battleModel.find({ emcees });
  }

  async getBattlesByEvent(event: string) {
    return this.battleModel.find({ event }).sort({ name: 1 });
  }

  async getBattleBySlug(slug: string) {
    return this.battleModel.findOne({ slug }).exec();
  }

  async updateStatus(id: string, status: VerseStatus, updatedBy: string) {
    const existing = await this.battleModel.findById(id);
    if (!existing) {
      throw new Error('Document not found');
    }

    const isChanged = existing.status !== status;

    if (isChanged) {
      try {
        await this.battleModel.findByIdAndUpdate(
          id,
          { status, updatedBy },
          { new: true },
        );
        return true;
      } catch (error) {
        throw new ResourceUpdateError(
          `Failed to update battle status: ${error.message}`,
        );
      }
    } else {
      return false;
    }
  }

  async updateVerse(id: string, verse: string, updatedBy: string) {
    const existing = await this.battleModel.findById(id);
    if (!existing) {
      throw new Error('Document not found');
    }

    const isChanged = existing.verse !== verse;

    if (isChanged) {
      try {
        const verseClean = cleanSearchText(verse, { removeHtml: true });

        await this.battleModel.findByIdAndUpdate(
          id,
          {
            verse,
            verseClean,
            updatedBy,
            status: verse ? VerseStatus.IN_PROGRESS : VerseStatus.EMPTY,
          },
          { new: true },
        );

        return true;
      } catch (error) {
        throw new ResourceUpdateError(
          `Failed to update battle verse: ${error.message}`,
        );
      }
    } else {
      return false;
    }
  }

  async updateJudges(input: UpdateBattleJudgesInput, updatedBy: string) {
    const session = await this.connection.startSession();
    session.startTransaction();

    try {
      const battle = await this.getById(
        input.battleId,
        ['emcees', 'promo'],
        session,
      );
      if (!battle) {
        throw new ResourceNotFoundError('Battle not found');
      }

      if (battle.promo) {
        throw new ValidationError('Promo battles cannot have judging');
      }

      const emceeIds = battle.emcees.map((e: any) =>
        typeof e === 'string' ? e : e._id.toString(),
      );

      const judgingEntries = [] as {
        judgeId: string;
        content: string;
        votedFor: string[];
      }[];

      for (const entry of input.judging) {
        let judgeId = entry.judgeId;

        if (!judgeId) {
          const created = await this.judgeService.create(
            { name: entry.alias, createdBy: updatedBy } as any,
            session,
          );
          judgeId = created._id.toString();
        }

        const votedForInvalid = entry.votedFor.find(
          (id) => !emceeIds.includes(id),
        );
        if (votedForInvalid) {
          throw new ValidationError(`Invalid votedFor ID: ${votedForInvalid}`);
        }

        // Only accept emcee or judge prefixes
        const isValidJudgeId =
          judgeId.startsWith(PREFIXES.emcee) ||
          judgeId.startsWith(PREFIXES.judge);
        if (!isValidJudgeId) {
          throw new ValidationError('Invalid judgeId prefix');
        }

        judgingEntries.push({
          judgeId,
          content: entry.content,
          votedFor: entry.votedFor,
        });
      }

      await this.battleModel.findByIdAndUpdate(
        input.battleId,
        { judging: judgingEntries, updatedBy },
        { new: true, session },
      );

      await session.commitTransaction();
      return true;
    } catch (error) {
      await session.abortTransaction();
      if (
        error instanceof ValidationError ||
        error instanceof ResourceNotFoundError
      ) {
        throw error;
      }
      throw new ResourceUpdateError(
        `Failed to update battle judges: ${error.message}`,
      );
    } finally {
      session.endSession();
    }
  }

  async generateVerse(id: string, userEmail: string, updatedBy: string) {
    const isSuperAdmin = await this.roleService.isSuperAdmin(userEmail);
    if (!isSuperAdmin) {
      throw new ForbiddenError(
        'You do not have permission to generate a verse',
      );
    }

    const existing = await this.getById(id, ['status', 'youtubeVideoUrls']);

    if (!existing) {
      throw new ResourceNotFoundError('Battle not found');
    }

    if (existing.status !== VerseStatus.EMPTY) {
      throw new ValidationError('Battle is not empty');
    }

    const verses: string[] = [];

    // Process each video URL and generate verses
    for (let i = 0; i < existing.youtubeVideoUrls.length; i++) {
      const url = existing.youtubeVideoUrls[i];
      let audioPath: string | null = null;

      try {
        audioPath = await youtubeToMp3Download(
          url,
          `ai-generated-verse-${i + 1}.mp3`,
        );

        const form = new FormData();
        form.append('file', fs.createReadStream(audioPath));
        form.append('language', 'tl');

        const response = await firstValueFrom(
          this.httpService.post(
            'https://api.lemonfox.ai/v1/audio/transcriptions',
            form,
            {
              headers: {
                ...form.getHeaders(),
                Authorization: `Bearer ${process.env.WHISPER_API_TOKEN}`,
              },
              maxBodyLength: Infinity,
            },
          ),
        );

        if (response.data.text) {
          const verseText = response.data.text.replace(/\./g, '');
          verses.push(verseText);
        }
      } finally {
        // Clean up the audio file after transcription (success or failure)
        if (audioPath && fs.existsSync(audioPath)) {
          try {
            fs.unlinkSync(audioPath);
            console.info(`🗑️  Deleted audio file: ${audioPath}`);
          } catch (error) {
            console.warn(
              `⚠️  Failed to delete audio file: ${audioPath}`,
              error,
            );
          }
        }
      }
    }

    if (verses.length === 0) {
      return false;
    }

    // Concatenate all verses with a space separator
    const combinedVerse = verses.join(' ');
    const updated = await this.updateVerse(id, combinedVerse, updatedBy);
    return updated;
  }

  async getRecentBattlesWithVerses(
    league?: string,
    limit?: number,
  ): Promise<Battle[]> {
    const defaultLimit = 3;
    const finalLimit = limit ?? defaultLimit;

    // Build base query for battles with verses
    const query: Record<string, any> = {
      verse: { $exists: true, $ne: null },
      status: VerseStatus.PUBLISHED,
    };

    // If league filter is provided, find events by league and filter battles by those events
    if (league) {
      const events = await this.eventModel
        .find({ league })
        .select('_id')
        .exec();

      if (!events || events.length === 0) {
        return []; // No events found for the league, return empty array
      }

      const eventIds = events.map((e) => e._id);
      query.event = { $in: eventIds };
    }

    return this.battleModel
      .find(query)
      .sort({ createdAt: -1 })
      .limit(finalLimit)
      .exec();
  }

  async updateYoutubeViews(
    input: UpdateYoutubeViewsInput,
    updatedBy: string,
    ipAddress?: string,
  ): Promise<{ success: boolean; message: string }> {
    const session = await this.connection.startSession();
    session.startTransaction();

    try {
      // Find the battle by slug
      const battle = await this.battleModel
        .findOne({ slug: input.battleSlug })
        .session(session);

      if (!battle) {
        throw new ValidationError('Battle not found');
      }

      // Check if youtubeViews was updated in the last 24 hours
      const lastUpdate = new Date(battle.updatedAt.toString());
      const now = new Date();
      const hoursSinceUpdate =
        (now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60);

      if (hoursSinceUpdate < 24) {
        await session.abortTransaction();
        return {
          success: false,
          message: 'YouTube views were updated less than 24 hours ago',
        };
      }

      // Get the first YouTube video URL and extract video ID
      if (!battle.youtubeVideoUrls || battle.youtubeVideoUrls.length === 0) {
        throw new ValidationError(
          'No YouTube video URLs found for this battle',
        );
      }

      const firstVideoUrl = battle.youtubeVideoUrls[0];
      const videoId = extractYouTubeVideoID(firstVideoUrl);

      if (!videoId) {
        throw new ValidationError('Invalid YouTube video URL');
      }

      // Fetch fresh YouTube stats
      const stats = await fetchYoutubeStats(videoId, this.httpService);

      // Update the battle's youtubeViews
      await this.battleModel.findByIdAndUpdate(
        battle._id,
        {
          youtubeViews: stats.views,
          youtubeLikes: stats.likes,
          updatedAt: now,
        },
        { session },
      );

      // Create a record in youtubeViews collection
      await this.youtubeViewsModel.create(
        [
          {
            battleSlug: input.battleSlug,
            ipAddress,
            createdBy: updatedBy,
            updatedBy: updatedBy,
          },
        ],
        { session },
      );

      await session.commitTransaction();

      return {
        success: true,
        message: 'YouTube views updated successfully',
      };
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }
}
