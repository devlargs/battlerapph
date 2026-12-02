import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model } from 'mongoose';
import { BattleType } from '../battle/battle.enum';
import { League, LeagueDocument } from '../league/league.model';
import { CreateBattleRecordInput } from './battle-record.input';
import { BattleRecord, BattleRecordDocument } from './battle-record.model';
import {
  BattleStats,
  EmceeLeagueStats,
  EmceeStats,
  EmceeTypeStats,
  TypeStats,
} from './battle-record.types';

@Injectable()
export class BattleRecordService {
  constructor(
    @InjectModel(BattleRecord.name)
    private battleRecordModel: Model<BattleRecordDocument>,
    @InjectModel(League.name)
    private leagueModel: Model<LeagueDocument>,
  ) {}

  async create(
    input: CreateBattleRecordInput,
    session?: ClientSession,
  ): Promise<BattleRecord> {
    return this.battleRecordModel.create([input], { session })[0];
  }

  async createMany(
    inputs: CreateBattleRecordInput[],
    session?: ClientSession,
  ): Promise<BattleRecord[]> {
    return this.battleRecordModel.create(inputs, { session, ordered: true });
  }

  async deleteByBattleId(
    battleId: string,
    session?: ClientSession,
  ): Promise<void> {
    await this.battleRecordModel.deleteMany({ battleId }).session(session);
  }

  async getByBattleId(battleId: string): Promise<BattleRecord[]> {
    return this.battleRecordModel.find({ battleId }).exec();
  }

  async emceeStats(participantId: string): Promise<EmceeStats> {
    const records = await this.battleRecordModel.find({ participantId });

    // Calculate overall stats
    const overall = this.calculateStats(records);

    // Calculate stats by league
    const leagueIds = [...new Set(records.map((r) => r.leagueId))];
    const leagues = await this.leagueModel.find({ _id: { $in: leagueIds } });
    const leagueMap = new Map(leagues.map((l) => [l._id, l]));

    const byLeague = leagueIds.map((leagueId) => {
      const league = leagueMap.get(leagueId);
      const leagueRecords = records.filter((r) => r.leagueId === leagueId);
      const stats = {} as TypeStats;

      for (const type of Object.values(BattleType)) {
        const typeRecords = leagueRecords.filter((r) => r.battleType === type);
        stats[type] = this.calculateStats(typeRecords);
      }

      return {
        leagueId,
        leagueName: league?.name || 'Unknown League',
        stats,
      };
    });

    // Calculate stats by battle type
    const byType = {} as TypeStats;
    for (const type of Object.values(BattleType)) {
      const typeRecords = records.filter((r) => r.battleType === type);
      byType[type] = this.calculateStats(typeRecords);
    }

    return {
      overall,
      byLeague,
      byType,
    };
  }

  async emceeLeagueStats(
    participantId: string,
    leagueId: string,
  ): Promise<EmceeLeagueStats> {
    const records = await this.battleRecordModel.find({
      participantId,
      leagueId,
    });

    // Calculate overall stats for the league
    const overall = this.calculateStats(records);

    // Calculate stats by battle type
    const byType = {} as TypeStats;
    for (const type of Object.values(BattleType)) {
      const typeRecords = records.filter((r) => r.battleType === type);
      byType[type] = this.calculateStats(typeRecords);
    }

    return {
      overall,
      byType,
    };
  }

  async emceeTypeStats(
    participantId: string,
    type: BattleType,
  ): Promise<EmceeTypeStats> {
    const records = await this.battleRecordModel.find({
      participantId,
      battleType: type,
    });

    // Calculate overall stats for the battle type
    const overall = this.calculateStats(records);

    // Calculate stats by league
    const leagueIds = [...new Set(records.map((r) => r.leagueId))];
    const leagues = await this.leagueModel.find({ _id: { $in: leagueIds } });
    const leagueMap = new Map(leagues.map((l) => [l._id, l]));

    const byLeague = leagueIds.map((leagueId) => {
      const league = leagueMap.get(leagueId);
      const leagueRecords = records.filter((r) => r.leagueId === leagueId);
      const stats = {} as TypeStats;
      stats[type] = this.calculateStats(leagueRecords);

      return {
        leagueId,
        leagueName: league?.name || 'Unknown League',
        stats,
      };
    });

    return {
      overall,
      byLeague,
    };
  }

  private calculateStats(records: BattleRecord[]): BattleStats {
    const wins = records.filter((r) => r.winner).length;
    const total = records.length;
    const losses = total - wins;
    const winRate = +(total > 0 ? (wins / total) * 100 : 0).toFixed(0);

    return {
      wins,
      losses,
      total,
      winRate,
    };
  }
}
