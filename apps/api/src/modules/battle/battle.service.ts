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

import * as fs from 'fs';
import {
  extractYouTubeVideoID,
  generatePrefixedId,
  getYoutubeThumbnail,
} from 'largs-utils';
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
import { transcribeAudio } from 'src/utils/transcribeAudio';
import { youtubeToMp3Download } from 'src/utils/youtubeToMp3Download';
import { CreateBattleRecordInput } from '../battle-record/battle-record.input';
import { BattleRecordService } from '../battle-record/battle-record.service';
import { Emcee, EmceeDocument } from '../emcee/emcee.model';
import { Event, EventDocument } from '../event/event.model';
import { EventService } from '../event/event.service';
import { JudgeService } from '../judge/judge.service';
import { League, LeagueDocument } from '../league/league.model';
import { S3Service } from '../s3/s3.service';
import { stripSensitiveUserFields } from 'src/utils/stripSensitiveUserFields';
import {
  BattleType,
  VerseReferenceKind,
  VerseReferenceScope,
  VerseStatus,
} from './battle.enum';
import {
  BattleFilterInput,
  CreateBattleInput,
  UpdateBattleInput,
  UpdateBattleJudgesInput,
  UpdateYoutubeViewsInput,
  LineRhymeTagInput,
  RHYME_TAG_COLORS,
  VerseGroupInput,
  VerseLineInput,
  VerseReferenceInput,
} from './battle.input';
import { IBattleServiceHelpers } from './battle.interface';
import {
  BattleByYoutubeResponse,
  EmceeWithStats,
  PopulatedBattleByYoutube,
} from './battle-by-youtube.types';
import { Battle, BattleDocument, JudgingEntryDb } from './battle.model';
import { BattleConnection } from './battle.resolver';
import {
  JudgingEntry,
  LineRhymeTag,
  VerseGroup,
  VerseReference,
} from './battle.type';
import { VerseGroupService } from '../verse-group/verse-group.service';
import { VerseReferenceService } from '../verse-reference/verse-reference.service';
import { YoutubeViews, YoutubeViewsDocument } from './youtube-views.model';

const PUBLIC_USER_SELECT = '-password';

@Injectable()
export class BattleService implements IBattleServiceHelpers {
  constructor(
    @InjectModel(Battle.name) private battleModel: Model<BattleDocument>,
    @InjectModel(Emcee.name) private emceeModel: Model<EmceeDocument>,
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
    private verseGroupService: VerseGroupService,
    private verseReferenceService: VerseReferenceService,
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

  /**
   * Fetch YouTube statistics for ALL provided video URLs and sum them up.
   * Fails soft: invalid URLs and failed fetches contribute 0.
   */
  private async fetchTotalYoutubeStats(
    youtubeVideoUrls: string[],
  ): Promise<{ views: number; likes: number }> {
    const statsPromises = youtubeVideoUrls.map(async (url) => {
      const videoId = extractYouTubeVideoID(url);
      return videoId
        ? fetchYoutubeStats(videoId, this.httpService)
        : { views: 0, likes: 0 };
    });
    const allStats = await Promise.all(statsPromises);
    return {
      views: allStats.reduce((sum, stat) => sum + stat.views, 0),
      likes: allStats.reduce((sum, stat) => sum + stat.likes, 0),
    };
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
      const { views: totalViews, likes: totalLikes } =
        await this.fetchTotalYoutubeStats(input.youtubeVideoUrls);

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

      await this.verseGroupService.deleteByBattleId(_id.toString(), session);
      await this.verseReferenceService.deleteByBattleId(
        _id.toString(),
        session,
      );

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

  private mergeNameOrYoutubeSearch(
    query: Record<string, any>,
    nameFilter?: { contains?: string },
  ): Record<string, any> {
    const term = nameFilter?.contains?.trim();
    if (!term) {
      return query;
    }

    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchClause = {
      $or: [
        { name: { $regex: escaped, $options: 'i' } },
        { youtubeId: { $regex: escaped, $options: 'i' } },
      ],
    };

    if (Object.keys(query).length === 0) {
      return searchClause;
    }

    return { $and: [query, searchClause] };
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
      delete filtersWithoutLeague.isComplete;
      delete filtersWithoutLeague.verseIsComplete;

      const nameFilter = filtersWithoutLeague.name;
      delete filtersWithoutLeague.name;
      query = this.mergeNameOrYoutubeSearch(
        buildStringFieldQuery(filtersWithoutLeague),
        nameFilter,
      );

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
      delete filtersWithoutStatus.isComplete;
      delete filtersWithoutStatus.verseIsComplete;
      const nameFilter = filtersWithoutStatus?.name;
      delete filtersWithoutStatus?.name;
      query = filtersWithoutStatus
        ? this.mergeNameOrYoutubeSearch(
            buildStringFieldQuery(filtersWithoutStatus),
            nameFilter,
          )
        : this.mergeNameOrYoutubeSearch({}, nameFilter);
    }

    // Add status filter if provided
    if (filters?.status) {
      query.status = filters.status;
    }

    // Add completeness filters (incomplete also matches legacy docs missing the field)
    if (filters?.isComplete === true) {
      query.isComplete = true;
    } else if (filters?.isComplete === false) {
      query.$and = [
        ...((query.$and as Record<string, any>[]) ?? []),
        { $or: [{ isComplete: false }, { isComplete: { $exists: false } }] },
      ];
    }

    if (filters?.verseIsComplete === true) {
      query.verseIsComplete = true;
    } else if (filters?.verseIsComplete === false) {
      query.$and = [
        ...((query.$and as Record<string, any>[]) ?? []),
        {
          $or: [
            { verseIsComplete: false },
            { verseIsComplete: { $exists: false } },
          ],
        },
      ];
    }

    const sortField =
      filters?.sortBy ||
      Object.keys(query).find((key) => !key.startsWith('$')) ||
      'createdAt';
    const sortDirection: 1 | -1 = filters?.sortOrder === 'desc' ? -1 : 1;

    const sort: Record<string, 1 | -1> = { [sortField]: sortDirection };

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
    ];

    const docs = await this.battleModel.aggregate(pipeline).exec();

    // Calculate enhanced relevance scores and extract the matching <p>..</p>
    let enhancedDocsAll = docs
      .map((doc: any) => {
        const enhancedScore = calculateRelevanceScore(
          verseSearch,
          doc.verseClean || doc.verse || '',
          doc.relevanceScore,
        );

        const matchedParagraph = findMatchingParagraph(
          verseSearch,
          doc.verse || '',
        );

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
        .limit(2000)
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
        }
      }

      // Always refresh YouTube statistics on update - sum ALL videos.
      // Use the incoming URLs when provided, otherwise fall back to existing ones.
      const youtubeUrlsForStats = input.youtubeVideoUrls?.length
        ? input.youtubeVideoUrls
        : existingBattle.youtubeVideoUrls || [];

      if (youtubeUrlsForStats.length > 0) {
        const { views: totalViews, likes: totalLikes } =
          await this.fetchTotalYoutubeStats(youtubeUrlsForStats);

        // Avoid clobbering existing stats when the fetch fails (returns 0/0)
        if (totalViews > 0 || totalLikes > 0) {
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

  async updateVerses(
    id: string,
    verses: VerseLineInput[],
    updatedBy: string,
    verseGroups?: VerseGroupInput[] | null,
    rhymeTags?: LineRhymeTagInput[] | null,
    references?: VerseReferenceInput[] | null,
  ): Promise<boolean> {
    const existing = await this.battleModel.findById(id);
    if (!existing) {
      throw new ResourceNotFoundError('Battle not found');
    }

    const ids = verses.map((line) => line.id);
    if (new Set(ids).size !== ids.length) {
      throw new ValidationError('Verse line IDs must be unique');
    }

    const existingByLineId = new Map(
      (existing.verses ?? []).map((line) => [line.id, line]),
    );

    const normalized = verses.map((line) => ({
      id: line.id,
      uid:
        line.uid?.trim() ||
        existingByLineId.get(line.id)?.uid ||
        generatePrefixedId(PREFIXES.verseLine),
      timestamp: line.timestamp,
      roundNumber: line.roundNumber ?? null,
      speaker: line.speaker.trim(),
      text: line.text.trim(),
    }));

    if (normalized.some((line) => !line.speaker || !line.text)) {
      throw new ValidationError('Each verse line requires speaker and text');
    }

    const lineIdSet = new Set(normalized.map((line) => line.id));
    const lineUidById = new Map(
      normalized.map((line) => [line.id, line.uid] as const),
    );
    const normalizedGroups =
      verseGroups === undefined
        ? undefined
        : verseGroups === null || verseGroups.length === 0
          ? null
          : this.normalizeVerseGroups(verseGroups, lineIdSet, lineUidById);

    const lineTextById = new Map(
      normalized.map((line) => [line.id, line.text] as const),
    );
    const normalizedRhymeTags =
      rhymeTags === undefined
        ? undefined
        : this.normalizeRhymeTags(rhymeTags, lineIdSet, lineTextById);

    const localVerseGroupIdSet = new Set(
      (normalizedGroups ?? []).map((group) => group.id),
    );
    const normalizedReferences =
      references === undefined
        ? undefined
        : references === null || references.length === 0
          ? null
          : await this.normalizeReferences(
              references,
              id,
              lineIdSet,
              lineUidById,
              localVerseGroupIdSet,
              lineTextById,
            );

    const session = await this.connection.startSession();
    session.startTransaction();

    try {
      await this.battleModel.findByIdAndUpdate(
        id,
        {
          verses: normalized,
          ...(normalizedRhymeTags !== undefined
            ? { rhymeTags: normalizedRhymeTags }
            : {}),
          updatedBy,
          status:
            normalized.length > 0 ? VerseStatus.IN_PROGRESS : VerseStatus.EMPTY,
        },
        { new: true, session },
      );

      if (normalizedGroups !== undefined) {
        await this.verseGroupService.syncForBattle(
          id,
          verseGroups ?? [],
          normalized,
          updatedBy,
          session,
        );
      }

      if (normalizedReferences !== undefined) {
        await this.verseReferenceService.syncForBattle(
          id,
          normalizedReferences ?? [],
          updatedBy,
          session,
        );
      }

      await session.commitTransaction();
      return true;
    } catch (error) {
      await session.abortTransaction();
      throw new ResourceUpdateError(
        `Failed to update battle verses: ${error.message}`,
      );
    } finally {
      session.endSession();
    }
  }

  async getVerseGroupsForBattle(battleId: string): Promise<VerseGroup[]> {
    return this.verseGroupService.findByBattleId(battleId);
  }

  async getReferencesForBattle(battleId: string): Promise<VerseReference[]> {
    const references =
      await this.verseReferenceService.findByBattleId(battleId);
    if (references.length === 0) {
      return references;
    }

    const targetVerseGroupIds = [
      ...new Set(
        references
          .map((reference) => reference.targetVerseGroupId?.trim())
          .filter(Boolean) as string[],
      ),
    ];
    const verseGroups =
      targetVerseGroupIds.length > 0
        ? await this.verseGroupService.findByIds(targetVerseGroupIds)
        : [];
    const groupById = new Map(verseGroups.map((group) => [group.id, group]));

    const battleIds = new Set<string>([battleId]);
    for (const reference of references) {
      if (reference.targetBattleId?.trim()) {
        battleIds.add(reference.targetBattleId.trim());
      }
    }
    for (const group of verseGroups) {
      if (group.battleId) {
        battleIds.add(group.battleId);
      }
    }

    const battles = await this.battleModel
      .find({ _id: { $in: [...battleIds] } })
      .select('_id slug name verses')
      .lean()
      .exec();

    const slugByBattleId = new Map(
      battles.map((battle) => [String(battle._id), battle.slug]),
    );
    const nameByBattleId = new Map(
      battles.map((battle) => [String(battle._id), battle.name]),
    );
    const versesByBattleId = new Map(
      battles.map((battle) => [String(battle._id), battle.verses ?? []]),
    );

    return references.map((reference) => {
      const linkBattleId = this.resolveReferenceLinkBattleId(
        reference,
        battleId,
        groupById,
      );
      const targetBattleSlug =
        linkBattleId && linkBattleId !== battleId
          ? slugByBattleId.get(linkBattleId)
          : reference.targetBattleId
            ? slugByBattleId.get(reference.targetBattleId)
            : undefined;

      return {
        ...reference,
        linkBattleId,
        targetBattleSlug: targetBattleSlug ?? reference.targetBattleSlug,
        linkBattleName:
          linkBattleId && linkBattleId !== battleId
            ? nameByBattleId.get(linkBattleId)
            : undefined,
        targetTimestamp: this.resolveReferenceTargetTimestamp(
          reference,
          battleId,
          linkBattleId,
          groupById,
          versesByBattleId,
        ),
        targetLineText: this.resolveReferenceTargetLineText(
          reference,
          battleId,
          linkBattleId,
          groupById,
          versesByBattleId,
        ),
      };
    });
  }

  private resolveReferenceLinkBattleId(
    reference: VerseReference,
    sourceBattleId: string,
    groupById: Map<string, VerseGroup>,
  ): string | undefined {
    if (reference.targetBattleId?.trim()) {
      return reference.targetBattleId.trim();
    }

    if (reference.targetVerseGroupId) {
      return (
        groupById.get(reference.targetVerseGroupId)?.battleId ?? sourceBattleId
      );
    }

    return sourceBattleId;
  }

  private resolveReferenceTargetTimestamp(
    reference: VerseReference,
    sourceBattleId: string,
    linkBattleId: string | undefined,
    groupById: Map<string, VerseGroup>,
    versesByBattleId: Map<
      string,
      Array<{ id: number; uid?: string; timestamp: number }>
    >,
  ): number | undefined {
    const battleId = linkBattleId ?? sourceBattleId;
    const verses = versesByBattleId.get(battleId) ?? [];

    if (
      reference.kind === VerseReferenceKind.LINE_REFERENCE ||
      reference.kind === VerseReferenceKind.LINE_PARODY
    ) {
      return this.lineTimestampFromVerses(
        verses,
        reference.targetLineId,
        reference.targetLineUid,
      );
    }

    if (
      reference.kind === VerseReferenceKind.LINE_VERSE_GROUP ||
      reference.kind === VerseReferenceKind.VERSE_GROUP_PARODY ||
      reference.kind === VerseReferenceKind.HIGHLIGHT_VERSE_GROUP
    ) {
      const group = reference.targetVerseGroupId
        ? groupById.get(reference.targetVerseGroupId)
        : undefined;
      if (!group) {
        return undefined;
      }

      return this.lineTimestampFromVerses(
        verses,
        group.startLineId,
        group.startLineUid,
      );
    }

    return undefined;
  }

  private resolveReferenceTargetLineText(
    reference: VerseReference,
    sourceBattleId: string,
    linkBattleId: string | undefined,
    groupById: Map<string, VerseGroup>,
    versesByBattleId: Map<
      string,
      Array<{ id: number; uid?: string; text: string; timestamp: number }>
    >,
  ): string | undefined {
    const battleId = linkBattleId ?? sourceBattleId;
    const verses = versesByBattleId.get(battleId) ?? [];

    if (
      reference.kind === VerseReferenceKind.LINE_REFERENCE ||
      reference.kind === VerseReferenceKind.LINE_PARODY
    ) {
      return this.lineTextFromVerses(
        verses,
        reference.targetLineId,
        reference.targetLineUid,
      );
    }

    if (
      reference.kind === VerseReferenceKind.LINE_VERSE_GROUP ||
      reference.kind === VerseReferenceKind.VERSE_GROUP_PARODY ||
      reference.kind === VerseReferenceKind.HIGHLIGHT_VERSE_GROUP
    ) {
      const group = reference.targetVerseGroupId
        ? groupById.get(reference.targetVerseGroupId)
        : undefined;
      if (!group?.label?.trim()) {
        return undefined;
      }

      return group.label.trim();
    }

    return undefined;
  }

  private lineTextFromVerses(
    verses: Array<{ id: number; uid?: string; text: string }>,
    lineId?: number,
    lineUid?: string,
  ): string | undefined {
    if (lineUid?.trim()) {
      const byUid = verses.find((line) => line.uid === lineUid.trim());
      if (byUid?.text?.trim()) {
        return byUid.text.trim();
      }
    }

    if (lineId != null) {
      const text = verses.find((line) => line.id === lineId)?.text?.trim();
      if (text) {
        return text;
      }
    }

    return undefined;
  }

  private lineTimestampFromVerses(
    verses: Array<{ id: number; uid?: string; timestamp: number }>,
    lineId?: number,
    lineUid?: string,
  ): number | undefined {
    if (lineUid?.trim()) {
      const byUid = verses.find((line) => line.uid === lineUid.trim());
      if (byUid) {
        return byUid.timestamp;
      }
    }

    if (lineId != null) {
      return verses.find((line) => line.id === lineId)?.timestamp;
    }

    return undefined;
  }

  private normalizeVerseGroups(
    verseGroups: VerseGroupInput[],
    lineIds: Set<number>,
    lineUidById: Map<number, string>,
  ): VerseGroup[] | null {
    if (verseGroups.length === 0) {
      return null;
    }

    const groupIds = new Set<string>();

    return verseGroups.map((group) => {
      const id = group.id.trim();
      const speaker = group.speaker.trim();

      if (!id) {
        throw new ValidationError('Each verse group requires an id');
      }

      if (groupIds.has(id)) {
        throw new ValidationError('Verse group IDs must be unique');
      }
      groupIds.add(id);

      if (!speaker) {
        throw new ValidationError('Each verse group requires a speaker');
      }

      if (group.startLineId > group.endLineId) {
        throw new ValidationError(
          `Verse group "${id}" has startLineId greater than endLineId`,
        );
      }

      for (
        let lineId = group.startLineId;
        lineId <= group.endLineId;
        lineId += 1
      ) {
        if (!lineIds.has(lineId)) {
          throw new ValidationError(
            `Verse group "${id}" references missing line id ${lineId}`,
          );
        }
      }

      return {
        id,
        roundNumber: group.roundNumber,
        speaker,
        startLineId: group.startLineId,
        endLineId: group.endLineId,
        startLineUid:
          lineUidById.get(group.startLineId) ?? group.startLineUid?.trim(),
        endLineUid:
          lineUidById.get(group.endLineId) ?? group.endLineUid?.trim(),
        label: group.label?.trim() || undefined,
        explanation: group.explanation?.trim() || undefined,
        techniques: (group.techniques ?? [])
          .map((technique) => technique.trim())
          .filter(Boolean),
      };
    });
  }

  private normalizeRhymeTags(
    rhymeTags: LineRhymeTagInput[],
    lineIds: Set<number>,
    lineTextById: Map<number, string>,
  ): LineRhymeTag[] | null {
    if (rhymeTags.length === 0) {
      return null;
    }

    const tagIds = new Set<string>();
    const allowedColors = new Set<string>(RHYME_TAG_COLORS);

    return rhymeTags.map((tag) => {
      const id = tag.id.trim();

      if (!id) {
        throw new ValidationError('Each rhyme tag requires an id');
      }

      if (tagIds.has(id)) {
        throw new ValidationError('Rhyme tag IDs must be unique');
      }
      tagIds.add(id);

      if (!lineIds.has(tag.lineId)) {
        throw new ValidationError(
          `Rhyme tag "${id}" references missing line id ${tag.lineId}`,
        );
      }

      const lineText = lineTextById.get(tag.lineId) ?? '';

      if (!tag.syllables?.length) {
        throw new ValidationError(
          `Rhyme tag "${id}" requires at least one syllable`,
        );
      }

      const syllables = tag.syllables.map((syllable, index) => {
        const word = syllable.word.trim();
        const color = syllable.color.trim().toLowerCase();

        if (!word) {
          throw new ValidationError(
            `Rhyme tag "${id}" syllable ${index + 1} requires a word`,
          );
        }

        if (!allowedColors.has(color)) {
          throw new ValidationError(
            `Rhyme tag "${id}" syllable "${word}" has invalid color "${syllable.color}"`,
          );
        }

        if (syllable.start < 0 || syllable.end <= syllable.start) {
          throw new ValidationError(
            `Rhyme tag "${id}" syllable "${word}" has an invalid span`,
          );
        }

        if (syllable.end > lineText.length) {
          throw new ValidationError(
            `Rhyme tag "${id}" syllable "${word}" span exceeds line length`,
          );
        }

        const slice = lineText.slice(syllable.start, syllable.end);
        if (slice.toLowerCase() !== word.toLowerCase()) {
          throw new ValidationError(
            `Rhyme tag "${id}" syllable "${word}" does not match line text at [${syllable.start}, ${syllable.end})`,
          );
        }

        return {
          word,
          color,
          start: syllable.start,
          end: syllable.end,
        };
      });

      return {
        id,
        lineId: tag.lineId,
        syllables,
      };
    });
  }

  private normalizeReferenceScope(scope: string): VerseReferenceScope {
    const normalized = scope.trim().toLowerCase().replace(/_/g, '-');
    if (
      Object.values(VerseReferenceScope).includes(
        normalized as VerseReferenceScope,
      )
    ) {
      return normalized as VerseReferenceScope;
    }

    throw new ValidationError(`Invalid reference scope "${scope}"`);
  }

  private normalizeReferenceKind(kind: string): VerseReferenceKind {
    const normalized = kind.trim().toLowerCase().replace(/_/g, '-');
    if (
      Object.values(VerseReferenceKind).includes(
        normalized as VerseReferenceKind,
      )
    ) {
      return normalized as VerseReferenceKind;
    }

    throw new ValidationError(`Invalid reference kind "${kind}"`);
  }

  private async normalizeReferences(
    references: VerseReferenceInput[],
    sourceBattleId: string,
    lineIds: Set<number>,
    lineUidById: Map<number, string>,
    localVerseGroupIds: Set<string>,
    lineTextById: Map<number, string>,
  ): Promise<VerseReference[] | null> {
    if (references.length === 0) {
      return null;
    }

    const referenceIds = new Set<string>();
    const lineScopeKinds = new Set<string>([
      VerseReferenceKind.LINE_REFERENCE,
      VerseReferenceKind.LINE_PARODY,
      VerseReferenceKind.LINE_VERSE_GROUP,
      VerseReferenceKind.EXTERNAL,
    ]);
    const verseGroupScopeKinds = new Set<string>([
      VerseReferenceKind.VERSE_GROUP_PARODY,
      VerseReferenceKind.EXTERNAL,
    ]);
    const highlightScopeKinds = new Set<string>([
      VerseReferenceKind.HIGHLIGHT_EMCEE,
      VerseReferenceKind.HIGHLIGHT_LEAGUE,
      VerseReferenceKind.HIGHLIGHT_BATTLE,
      VerseReferenceKind.HIGHLIGHT_EVENT,
      VerseReferenceKind.HIGHLIGHT_VERSE_GROUP,
      VerseReferenceKind.EXTERNAL,
    ]);

    const targetVerseGroupIds = [
      ...new Set(
        references
          .map((reference) => reference.targetVerseGroupId?.trim())
          .filter(Boolean) as string[],
      ),
    ];
    const existingTargetVerseGroupIds =
      await this.verseGroupService.findExistingIds(targetVerseGroupIds);

    return references.map((reference) => {
      const id = reference.id.trim();

      if (!id) {
        throw new ValidationError('Each reference requires an id');
      }

      if (referenceIds.has(id)) {
        throw new ValidationError('Reference IDs must be unique');
      }
      referenceIds.add(id);

      const scope = this.normalizeReferenceScope(String(reference.scope));
      const kind = this.normalizeReferenceKind(String(reference.kind));
      const lineUid =
        reference.lineId != null
          ? (lineUidById.get(reference.lineId) ?? reference.lineUid?.trim())
          : reference.lineUid?.trim();

      if (scope === VerseReferenceScope.LINE) {
        if (!lineScopeKinds.has(kind)) {
          throw new ValidationError(
            `Reference "${id}" has invalid kind "${kind}" for line scope`,
          );
        }
        if (reference.lineId == null || !lineIds.has(reference.lineId)) {
          throw new ValidationError(
            `Reference "${id}" requires a valid lineId for line scope`,
          );
        }
      } else if (scope === VerseReferenceScope.VERSE_GROUP) {
        if (!verseGroupScopeKinds.has(kind)) {
          throw new ValidationError(
            `Reference "${id}" has invalid kind "${kind}" for verse-group scope`,
          );
        }
        const verseGroupId = reference.verseGroupId?.trim();
        if (!verseGroupId || !localVerseGroupIds.has(verseGroupId)) {
          throw new ValidationError(
            `Reference "${id}" requires a valid verseGroupId for verse-group scope`,
          );
        }
      } else if (scope === VerseReferenceScope.HIGHLIGHT) {
        if (!highlightScopeKinds.has(kind)) {
          throw new ValidationError(
            `Reference "${id}" has invalid kind "${kind}" for highlight scope`,
          );
        }
        if (reference.lineId == null || !lineIds.has(reference.lineId)) {
          throw new ValidationError(
            `Reference "${id}" requires a valid lineId for highlight scope`,
          );
        }
        const lineText = lineTextById.get(reference.lineId) ?? '';
        if (
          reference.start == null ||
          reference.end == null ||
          reference.start < 0 ||
          reference.end <= reference.start ||
          reference.end > lineText.length
        ) {
          throw new ValidationError(
            `Reference "${id}" has an invalid highlight span`,
          );
        }
      } else {
        throw new ValidationError(
          `Reference "${id}" has invalid scope "${scope}"`,
        );
      }

      let targetLineUid = reference.targetLineUid?.trim();
      let targetBattleId = reference.targetBattleId?.trim();

      if (
        kind === VerseReferenceKind.LINE_REFERENCE ||
        kind === VerseReferenceKind.LINE_PARODY
      ) {
        const inSourceBattle =
          reference.targetLineId != null && lineIds.has(reference.targetLineId);
        const crossBattle =
          Boolean(targetBattleId) && targetBattleId !== sourceBattleId;

        if (!inSourceBattle && !crossBattle) {
          throw new ValidationError(
            `Reference "${id}" requires a targetBattleId`,
          );
        }

        if (crossBattle) {
          if (!targetLineUid) {
            throw new ValidationError(
              `Reference "${id}" requires targetLineUid for cross-battle line targets`,
            );
          }
        } else if (reference.targetLineId == null) {
          throw new ValidationError(
            `Reference "${id}" requires a valid targetLineId`,
          );
        } else {
          targetLineUid =
            lineUidById.get(reference.targetLineId) ?? targetLineUid;
          targetBattleId = undefined;
        }
      }

      if (
        kind === VerseReferenceKind.LINE_VERSE_GROUP ||
        kind === VerseReferenceKind.HIGHLIGHT_VERSE_GROUP ||
        kind === VerseReferenceKind.VERSE_GROUP_PARODY
      ) {
        const targetVerseGroupId = reference.targetVerseGroupId?.trim();
        if (
          !targetVerseGroupId ||
          !existingTargetVerseGroupIds.has(targetVerseGroupId)
        ) {
          throw new ValidationError(
            `Reference "${id}" requires a valid targetVerseGroupId`,
          );
        }
      }

      if (kind === VerseReferenceKind.HIGHLIGHT_EMCEE) {
        if (!reference.targetEmceeId?.trim()) {
          throw new ValidationError(
            `Reference "${id}" requires a targetEmceeId`,
          );
        }
      }

      if (kind === VerseReferenceKind.HIGHLIGHT_LEAGUE) {
        if (!reference.targetLeagueId?.trim()) {
          throw new ValidationError(
            `Reference "${id}" requires a targetLeagueId`,
          );
        }
      }

      if (kind === VerseReferenceKind.HIGHLIGHT_BATTLE) {
        if (!reference.targetBattleId?.trim()) {
          throw new ValidationError(
            `Reference "${id}" requires a targetBattleId`,
          );
        }
      }

      if (kind === VerseReferenceKind.HIGHLIGHT_EVENT) {
        if (!reference.targetEventId?.trim()) {
          throw new ValidationError(
            `Reference "${id}" requires a targetEventId`,
          );
        }
      }

      if (kind === VerseReferenceKind.EXTERNAL) {
        const externalLabel = reference.externalLabel?.trim();
        const externalUrl = reference.externalUrl?.trim();
        if (!externalLabel || !externalUrl) {
          throw new ValidationError(
            `Reference "${id}" requires externalLabel and externalUrl`,
          );
        }
      }

      return {
        id,
        scope,
        kind,
        lineId: reference.lineId ?? undefined,
        lineUid,
        verseGroupId: reference.verseGroupId?.trim() || undefined,
        start: reference.start ?? undefined,
        end: reference.end ?? undefined,
        targetLineId: reference.targetLineId ?? undefined,
        targetLineUid,
        targetVerseGroupId: reference.targetVerseGroupId?.trim() || undefined,
        targetEmceeId: reference.targetEmceeId?.trim() || undefined,
        targetLeagueId: reference.targetLeagueId?.trim() || undefined,
        targetBattleId:
          targetBattleId || reference.targetBattleId?.trim() || undefined,
        targetEventId: reference.targetEventId?.trim() || undefined,
        externalLabel: reference.externalLabel?.trim() || undefined,
        externalUrl: reference.externalUrl?.trim() || undefined,
      };
    });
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

        const transcription = await transcribeAudio(
          audioPath,
          this.httpService,
        );

        if (transcription) {
          const verseText = transcription.replace(/\./g, '');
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

  async getRelatedDataByYoutubeId(
    rawYoutubeId: string,
  ): Promise<BattleByYoutubeResponse> {
    const battle = await this.findBattleByYoutubeId(rawYoutubeId);

    if (!battle) {
      throw new ResourceNotFoundError(
        `Battle not found for YouTube ID: ${rawYoutubeId}`,
      );
    }

    await battle.populate([
      { path: 'createdBy', select: PUBLIC_USER_SELECT },
      { path: 'updatedBy', select: PUBLIC_USER_SELECT },
      {
        path: 'event',
        populate: [
          { path: 'location' },
          {
            path: 'league',
            populate: { path: 'founder' },
          },
          { path: 'createdBy', select: PUBLIC_USER_SELECT },
          { path: 'updatedBy', select: PUBLIC_USER_SELECT },
        ],
      },
      {
        path: 'emcees',
        populate: [
          { path: 'reppin' },
          { path: 'techniques' },
          { path: 'createdBy', select: PUBLIC_USER_SELECT },
          { path: 'updatedBy', select: PUBLIC_USER_SELECT },
        ],
      },
      {
        path: 'winners',
        populate: [
          { path: 'reppin' },
          { path: 'techniques' },
          { path: 'createdBy', select: PUBLIC_USER_SELECT },
          { path: 'updatedBy', select: PUBLIC_USER_SELECT },
        ],
      },
    ]);

    const judging = await this.resolveJudging(battle.judging ?? []);
    const emceesWithStats = await this.attachEmceeStats(
      (battle.emcees ?? []) as EmceeDocument[],
    );
    const battleRecords = await this.battleRecordService.getByBattleId(
      battle._id.toString(),
    );

    const battleObject = stripSensitiveUserFields(
      battle.toObject(),
    ) as PopulatedBattleByYoutube;

    const payload: BattleByYoutubeResponse = {
      battle: {
        ...battleObject,
        event: stripSensitiveUserFields(battle.event) as Event,
        emcees: emceesWithStats,
        winners: stripSensitiveUserFields(battle.winners ?? []) as Emcee[],
        judging,
      },
      battleRecords,
    };

    return stripSensitiveUserFields(payload);
  }

  private normalizeYoutubeId(raw: string): string {
    const trimmed = raw.trim();
    const extracted = extractYouTubeVideoID(trimmed);
    return extracted ?? trimmed;
  }

  private async findBattleByYoutubeId(
    rawYoutubeId: string,
  ): Promise<BattleDocument | null> {
    const youtubeId = this.normalizeYoutubeId(rawYoutubeId);
    const byYoutubeId = await this.battleModel.findOne({ youtubeId }).exec();

    if (byYoutubeId) {
      return byYoutubeId;
    }

    const escaped = youtubeId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    return this.battleModel
      .findOne({ youtubeVideoUrls: { $regex: escaped } })
      .exec();
  }

  private async attachEmceeStats(
    emcees: EmceeDocument[],
  ): Promise<EmceeWithStats[]> {
    return Promise.all(
      emcees.map(async (emcee) => {
        const stats = await this.battleRecordService.emceeStats(
          emcee._id.toString(),
        );

        return {
          ...(stripSensitiveUserFields(emcee.toObject()) as Emcee),
          wins: stats.overall.wins,
          losses: stats.overall.losses,
          winRate: stats.overall.winRate,
        };
      }),
    );
  }

  private async resolveJudging(
    judging: JudgingEntryDb[],
  ): Promise<JudgingEntry[]> {
    if (!judging.length) {
      return [];
    }

    const judgeIds = judging.map((entry) => entry.judgeId);
    const emceeIds = judgeIds.filter((id) => id.startsWith(PREFIXES.emcee));
    const createdJudgeIds = judgeIds.filter((id) =>
      id.startsWith(PREFIXES.judge),
    );

    const emcees = await this.emceeModel.find({ _id: { $in: emceeIds } });
    const judges = await this.judgeService.getByIds(createdJudgeIds);

    const emceeMap = new Map<string, string>();
    const judgeMap = new Map<string, string>();

    emcees.forEach((emcee) => emceeMap.set(emcee._id.toString(), emcee.alias));
    judges.forEach((judge) => judgeMap.set(judge._id.toString(), judge.name));

    return judging.map((entry) => {
      const id = entry.judgeId;
      const isEmcee = id.startsWith(PREFIXES.emcee);
      const alias = isEmcee ? emceeMap.get(id) : judgeMap.get(id);

      return {
        judge: { id, alias: alias ?? 'Unknown' },
        content: entry.content,
        votedFor: entry.votedFor,
      };
    });
  }
}
