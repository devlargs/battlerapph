import { Injectable } from '@nestjs/common';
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

@Injectable()
export class DevStatsService {
  constructor(
    private readonly s3Service: S3Service,
    private readonly emceeService: EmceeService,
    private readonly locationService: LocationService,
    private readonly eventService: EventService,
    private readonly userService: UserService,
    private readonly leagueService: LeagueService,
    private readonly battleService: BattleService,
  ) {}

  async getDevStats(): Promise<DevStats> {
    const [emcees, locations, events, users, leagues, battles] =
      await Promise.all([
        this.getCollectionStats('emcees'),
        this.getCollectionStats('locations'),
        this.getCollectionStats('events'),
        this.getCollectionStats('users'),
        this.getCollectionStats('leagues'),
        this.getCollectionStats('battles'),
      ]);

    return {
      emcees,
      locations,
      events,
      users,
      leagues,
      battles,
    };
  }

  private async getCollectionStats(
    collection: string,
  ): Promise<CollectionStats> {
    console.log(collection.slice(0, -1));

    const [s3Count, mongoCount] = await Promise.all([
      this.s3Service.getImageCount(collection.slice(0, -1)),
      this.getMongoImageCount(collection),
    ]);

    const imagesCount: ImageCount = {
      s3: s3Count,
      mongodb: mongoCount,
      tally: s3Count === mongoCount,
    };

    return { imagesCount };
  }

  private async getMongoImageCount(collection: string): Promise<number> {
    switch (collection) {
      case 'emcees': {
        const { edges } = await this.emceeService.list({});
        return edges.filter((e) => e.node.image).length;
      }
      case 'events': {
        const { edges } = await this.eventService.list({});
        return edges.filter((e) => e.node.image).length;
      }
      case 'locations': {
        const { edges } = await this.locationService.list({});
        return edges.filter((l) => l.node.image).length;
      }
      case 'users': {
        const { edges } = await this.userService.list({});
        return edges.filter((u) => u.node.image).length;
      }
      case 'leagues': {
        const { edges } = await this.leagueService.list({});
        return edges.filter((l) => l.node.image).length;
      }
      case 'battles': {
        const { edges } = await this.battleService.list({});
        return edges.filter((b) => b.node.image).length;
      }
      default:
        return 0;
    }
  }
}
