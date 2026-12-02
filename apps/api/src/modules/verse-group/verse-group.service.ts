import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model } from 'mongoose';
import { VerseGroupInput } from '../battle/battle.input';
import { VerseGroup } from '../battle/battle.type';
import { VerseGroupDocument, VerseGroupEntity } from './verse-group.model';

type NormalizedLine = {
  id: number;
  uid?: string;
};

@Injectable()
export class VerseGroupService {
  constructor(
    @InjectModel(VerseGroupEntity.name)
    private verseGroupModel: Model<VerseGroupDocument>,
  ) {}

  async findByBattleId(battleId: string): Promise<VerseGroup[]> {
    const groups = await this.verseGroupModel
      .find({ battleId })
      .sort({ startLineId: 1, _id: 1 })
      .lean()
      .exec();

    return groups.map((group) => this.toGraphql(group));
  }

  async search(
    query?: string,
    battleId?: string,
    limit = 20,
  ): Promise<VerseGroup[]> {
    const filter: Record<string, unknown> = {};

    if (battleId) {
      filter.battleId = battleId;
    }

    if (query?.trim()) {
      filter.label = { $regex: query.trim(), $options: 'i' };
    }

    const groups = await this.verseGroupModel
      .aggregate([
        { $match: filter },
        { $sort: { updatedAt: -1 } },
        { $limit: limit },
        {
          $lookup: {
            from: 'battles',
            localField: 'battleId',
            foreignField: '_id',
            as: 'battle',
          },
        },
        {
          $unwind: {
            path: '$battle',
            preserveNullAndEmptyArrays: true,
          },
        },
      ])
      .exec();

    return groups.map((group) => this.toGraphql(group, group.battle?.name));
  }

  async existsById(id: string): Promise<boolean> {
    const count = await this.verseGroupModel.countDocuments({ _id: id }).exec();
    return count > 0;
  }

  async findExistingIds(ids: string[]): Promise<Set<string>> {
    if (ids.length === 0) {
      return new Set();
    }

    const groups = await this.verseGroupModel
      .find({ _id: { $in: ids } })
      .select('_id')
      .lean()
      .exec();

    return new Set(groups.map((group) => group._id));
  }

  async findByIds(ids: string[]): Promise<VerseGroup[]> {
    if (ids.length === 0) {
      return [];
    }

    const groups = await this.verseGroupModel
      .find({ _id: { $in: ids } })
      .lean()
      .exec();

    return groups.map((group) => this.toGraphql(group));
  }

  async syncForBattle(
    battleId: string,
    groups: VerseGroupInput[],
    lines: NormalizedLine[],
    updatedBy: string,
    session?: ClientSession,
  ): Promise<void> {
    const lineUidById = new Map(lines.map((line) => [line.id, line.uid]));

    const docs = groups.map((group) => ({
      _id: group.id.trim(),
      battleId,
      roundNumber: group.roundNumber,
      speaker: group.speaker.trim(),
      startLineId: group.startLineId,
      endLineId: group.endLineId,
      startLineUid:
        lineUidById.get(group.startLineId) ?? group.startLineUid?.trim(),
      endLineUid: lineUidById.get(group.endLineId) ?? group.endLineUid?.trim(),
      label: group.label?.trim() || undefined,
      explanation: group.explanation?.trim() || undefined,
      techniques: (group.techniques ?? [])
        .map((technique) => technique.trim())
        .filter(Boolean),
      updatedBy,
    }));

    const incomingIds = docs.map((doc) => doc._id);

    await this.verseGroupModel
      .deleteMany(
        {
          battleId,
          _id: { $nin: incomingIds },
        },
        { session },
      )
      .exec();

    if (docs.length === 0) {
      return;
    }

    await this.verseGroupModel.bulkWrite(
      docs.map((doc) => ({
        updateOne: {
          filter: { _id: doc._id },
          update: {
            $set: doc,
            $setOnInsert: { createdBy: updatedBy },
          },
          upsert: true,
        },
      })),
      { session },
    );
  }

  async deleteByBattleId(battleId: string, session?: ClientSession) {
    await this.verseGroupModel.deleteMany({ battleId }, { session }).exec();
  }

  private toGraphql(
    group: VerseGroupEntity & { _id: string },
    battleName?: string,
  ): VerseGroup {
    return {
      id: group._id,
      battleId: group.battleId,
      battleName,
      roundNumber: group.roundNumber,
      speaker: group.speaker,
      startLineId: group.startLineId,
      endLineId: group.endLineId,
      startLineUid: group.startLineUid,
      endLineUid: group.endLineUid,
      label: group.label,
      explanation: group.explanation,
      techniques: group.techniques ?? [],
    };
  }
}
