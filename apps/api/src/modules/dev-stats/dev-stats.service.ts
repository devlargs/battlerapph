import { Injectable, Logger } from '@nestjs/common';
import {
  CollectionStats,
  DevStats,
  ImageCount,
} from '../../types/dev-stats.type';
import { BattleService } from '../battle/battle.service';
import { EmceeService } from '../emcee/emcee.service';
import { EventService } from '../event/event.service';
import { LeagueService } from '../league/league.service';
import { LocationService } from '../location/location.service';
import { S3Service } from '../s3/s3.service';
import { UserService } from '../user/user.service';
import { VerseService } from '../verse/verse.service';

export type CollectionType =
  | 'emcees'
  | 'locations'
  | 'events'
  | 'users'
  | 'leagues'
  | 'battles'
  | 'verses';
type ServiceMap = {
  [K in CollectionType]: {
    service: any;
    singular: string;
  };
};

@Injectable()
export class DevStatsService {
  private readonly logger = new Logger(DevStatsService.name);
  private readonly serviceMap: ServiceMap;

  constructor(
    private readonly s3Service: S3Service,
    private readonly emceeService: EmceeService,
    private readonly locationService: LocationService,
    private readonly eventService: EventService,
    private readonly userService: UserService,
    private readonly leagueService: LeagueService,
    private readonly battleService: BattleService,
    private readonly verseService: VerseService,
  ) {
    this.serviceMap = {
      emcees: { service: this.emceeService, singular: 'emcee' },
      locations: { service: this.locationService, singular: 'location' },
      events: { service: this.eventService, singular: 'event' },
      users: { service: this.userService, singular: 'user' },
      leagues: { service: this.leagueService, singular: 'league' },
      battles: { service: this.battleService, singular: 'battle' },
      verses: { service: this.verseService, singular: 'verse' },
    };
  }

  async getDevStats(
    requestedCollections?: CollectionType[],
  ): Promise<Partial<DevStats>> {
    try {
      const collections: CollectionType[] = requestedCollections || [
        'emcees',
        'locations',
        'events',
        'users',
        'leagues',
        'battles',
        'verses',
      ];

      const stats = await Promise.all(
        collections.map((collection) => this.getCollectionStats(collection)),
      );

      const result: Partial<DevStats> = {};
      collections.forEach((collection, index) => {
        result[collection] = stats[index];
      });

      return result;
    } catch (error) {
      this.logger.error('Failed to get dev stats', error);
      throw error;
    }
  }

  private async getCollectionStats(
    collection: CollectionType,
  ): Promise<CollectionStats> {
    try {
      const { service, singular } = this.serviceMap[collection];

      const [s3Count, mongoCount, collectionCount] = await Promise.all([
        this.s3Service.getImageCount(singular),
        service.countDocuments(true),
        service.countDocuments(),
      ]);

      const imagesCount: ImageCount = {
        s3: s3Count,
        mongodb: mongoCount,
        tally: s3Count === mongoCount,
      };

      return { imagesCount, collectionCount };
    } catch (error) {
      this.logger.error(`Failed to get stats for ${collection}`, error);
      throw error;
    }
  }
}
