import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model } from 'mongoose';
import { VerseReferenceKind } from '../battle/battle.enum';
import { Battle, BattleDocument } from '../battle/battle.model';
import { VerseReference } from '../battle/battle.type';
import { Emcee, EmceeDocument } from '../emcee/emcee.model';
import { Event, EventDocument } from '../event/event.model';
import { League, LeagueDocument } from '../league/league.model';
import {
  VerseGroupDocument,
  VerseGroupEntity,
} from '../verse-group/verse-group.model';
import {
  ReferenceLeaderboardEntry,
  ReferenceLeaderboards,
} from './verse-reference.types';
import {
  VerseReferenceDocument,
  VerseReferenceEntity,
} from './verse-reference.model';

type LineGroupId = {
  battleId: string;
  lineKey: string;
};

@Injectable()
export class VerseReferenceService {
  constructor(
    @InjectModel(VerseReferenceEntity.name)
    private verseReferenceModel: Model<VerseReferenceDocument>,
    @InjectModel(Emcee.name)
    private emceeModel: Model<EmceeDocument>,
    @InjectModel(Event.name)
    private eventModel: Model<EventDocument>,
    @InjectModel(League.name)
    private leagueModel: Model<LeagueDocument>,
    @InjectModel(Battle.name)
    private battleModel: Model<BattleDocument>,
    @InjectModel(VerseGroupEntity.name)
    private verseGroupModel: Model<VerseGroupDocument>,
  ) {}

  async findByBattleId(battleId: string): Promise<VerseReference[]> {
    const references = await this.verseReferenceModel
      .find({ sourceBattleId: battleId })
      .sort({ lineId: 1, start: 1, _id: 1 })
      .lean()
      .exec();

    return references.map((reference) => this.toGraphql(reference));
  }

  async syncForBattle(
    battleId: string,
    references: VerseReference[],
    updatedBy: string,
    session?: ClientSession,
  ): Promise<void> {
    const docs = references.map((reference) => ({
      _id: reference.id,
      sourceBattleId: battleId,
      scope: reference.scope,
      kind: reference.kind,
      lineId: reference.lineId ?? null,
      lineUid: reference.lineUid ?? null,
      verseGroupId: reference.verseGroupId ?? null,
      start: reference.start ?? null,
      end: reference.end ?? null,
      targetLineId: reference.targetLineId ?? null,
      targetLineUid: reference.targetLineUid ?? null,
      targetVerseGroupId: reference.targetVerseGroupId ?? null,
      targetEmceeId: reference.targetEmceeId ?? null,
      targetLeagueId: reference.targetLeagueId ?? null,
      targetBattleId: reference.targetBattleId ?? null,
      targetEventId: reference.targetEventId ?? null,
      externalLabel: reference.externalLabel ?? null,
      externalUrl: reference.externalUrl ?? null,
      updatedBy,
    }));

    const incomingIds = docs.map((doc) => doc._id);

    await this.verseReferenceModel
      .deleteMany(
        {
          sourceBattleId: battleId,
          _id: { $nin: incomingIds },
        },
        { session },
      )
      .exec();

    if (docs.length === 0) {
      return;
    }

    await this.verseReferenceModel.bulkWrite(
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
    await this.verseReferenceModel
      .deleteMany({ sourceBattleId: battleId }, { session })
      .exec();
  }

  async getLeaderboards(limit = 20): Promise<ReferenceLeaderboards> {
    const safeLimit = Math.min(Math.max(limit, 1), 50);

    const [
      referencedEmcees,
      referencedEvents,
      referencedLeagues,
      referencedLines,
      referencedVerseGroups,
      parodiedLines,
      parodiedVerseGroups,
    ] = await Promise.all([
      this.leaderboardByTargetId<{
        _id: string;
        alias?: string;
        slug?: string;
      }>(
        VerseReferenceKind.HIGHLIGHT_EMCEE,
        'targetEmceeId',
        safeLimit,
        (id, entity) => ({
          label: entity?.alias ?? 'Unknown emcee',
          emceeId: id,
          emceeSlug: entity?.slug ?? id,
        }),
        (ids) =>
          this.emceeModel
            .find({ _id: { $in: ids } })
            .select('_id alias slug')
            .lean()
            .exec(),
      ),
      this.leaderboardByTargetId<{ _id: string; name?: string; slug?: string }>(
        VerseReferenceKind.HIGHLIGHT_EVENT,
        'targetEventId',
        safeLimit,
        (id, entity) => ({
          label: entity?.name ?? 'Unknown event',
          eventId: id,
          eventSlug: entity?.slug ?? id,
        }),
        (ids) =>
          this.eventModel
            .find({ _id: { $in: ids } })
            .select('_id name slug')
            .lean()
            .exec(),
      ),
      this.leaderboardByTargetId<{ _id: string; name?: string; slug?: string }>(
        VerseReferenceKind.HIGHLIGHT_LEAGUE,
        'targetLeagueId',
        safeLimit,
        (id, entity) => ({
          label: entity?.name ?? 'Unknown league',
          leagueId: id,
          leagueSlug: entity?.slug ?? id,
        }),
        (ids) =>
          this.leagueModel
            .find({ _id: { $in: ids } })
            .select('_id name slug')
            .lean()
            .exec(),
      ),
      this.leaderboardByLineKind(VerseReferenceKind.LINE_REFERENCE, safeLimit),
      this.leaderboardByVerseGroupKinds(
        [
          VerseReferenceKind.LINE_VERSE_GROUP,
          VerseReferenceKind.HIGHLIGHT_VERSE_GROUP,
        ],
        safeLimit,
      ),
      this.leaderboardByLineKind(VerseReferenceKind.LINE_PARODY, safeLimit),
      this.leaderboardByVerseGroupKinds(
        [VerseReferenceKind.VERSE_GROUP_PARODY],
        safeLimit,
      ),
    ]);

    return {
      referencedEmcees,
      referencedEvents,
      referencedLeagues,
      referencedLines,
      referencedVerseGroups,
      parodiedLines,
      parodiedVerseGroups,
    };
  }

  private async leaderboardByTargetId<T extends { _id: string }>(
    kind: VerseReferenceKind,
    targetField: string,
    limit: number,
    mapEntry: (
      id: string,
      entity: T | undefined,
    ) => Omit<ReferenceLeaderboardEntry, 'rank' | 'referenceCount'>,
    fetchEntities: (ids: string[]) => Promise<T[]>,
  ): Promise<ReferenceLeaderboardEntry[]> {
    const rows = (await this.verseReferenceModel
      .aggregate([
        { $match: { kind, [targetField]: { $nin: [null, ''] } } },
        { $group: { _id: `$${targetField}`, count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: limit },
      ])
      .exec()) as Array<{ _id: string; count: number }>;

    if (rows.length === 0) {
      return [];
    }

    const entities = await fetchEntities(rows.map((row) => row._id));
    const entityById = new Map(
      entities.map((entity) => [String(entity._id), entity]),
    );

    return rows.map((row, index) => ({
      rank: index + 1,
      referenceCount: row.count,
      ...mapEntry(row._id, entityById.get(row._id)),
    }));
  }

  private async leaderboardByLineKind(
    kind: VerseReferenceKind,
    limit: number,
  ): Promise<ReferenceLeaderboardEntry[]> {
    const rows = (await this.verseReferenceModel
      .aggregate([
        { $match: { kind } },
        {
          $addFields: {
            linkBattleId: { $ifNull: ['$targetBattleId', '$sourceBattleId'] },
            lineKey: {
              $ifNull: [
                '$targetLineUid',
                {
                  $cond: [
                    { $ne: ['$targetLineId', null] },
                    { $toString: '$targetLineId' },
                    null,
                  ],
                },
              ],
            },
          },
        },
        {
          $match: {
            linkBattleId: { $nin: [null, ''] },
            lineKey: { $nin: [null, ''] },
          },
        },
        {
          $group: {
            _id: { battleId: '$linkBattleId', lineKey: '$lineKey' },
            count: { $sum: 1 },
            targetLineId: { $first: '$targetLineId' },
            targetLineUid: { $first: '$targetLineUid' },
          },
        },
        { $sort: { count: -1, '_id.battleId': 1, '_id.lineKey': 1 } },
        { $limit: limit },
      ])
      .exec()) as Array<{
      _id: LineGroupId;
      count: number;
      targetLineId?: number;
      targetLineUid?: string;
    }>;

    return this.mapLineLeaderboardRows(rows);
  }

  private async leaderboardByVerseGroupKinds(
    kinds: VerseReferenceKind[],
    limit: number,
  ): Promise<ReferenceLeaderboardEntry[]> {
    const rows = (await this.verseReferenceModel
      .aggregate([
        {
          $match: {
            kind: { $in: kinds },
            targetVerseGroupId: { $nin: [null, ''] },
          },
        },
        { $group: { _id: '$targetVerseGroupId', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: limit },
      ])
      .exec()) as Array<{ _id: string; count: number }>;

    if (rows.length === 0) {
      return [];
    }

    const groups = await this.verseGroupModel
      .find({ _id: { $in: rows.map((row) => row._id) } })
      .select('_id label battleId startLineId startLineUid')
      .lean()
      .exec();
    const groupById = new Map(groups.map((group) => [group._id, group]));

    const battleIds = [
      ...new Set(
        groups.map((group) => group.battleId).filter(Boolean) as string[],
      ),
    ];
    const battles = battleIds.length
      ? await this.battleModel
          .find({ _id: { $in: battleIds } })
          .select('_id name slug verses')
          .lean()
          .exec()
      : [];
    const battleById = new Map(
      battles.map((battle) => [String(battle._id), battle]),
    );

    return rows.map((row, index) => {
      const group = groupById.get(row._id);
      const battle = group?.battleId
        ? battleById.get(group.battleId)
        : undefined;
      const lineMeta = group
        ? this.resolveLineMeta(
            battle?.verses ?? [],
            group.startLineId,
            group.startLineUid,
          )
        : undefined;

      return {
        rank: index + 1,
        referenceCount: row.count,
        label: group?.label?.trim() || `Verse group ${row._id.slice(0, 8)}`,
        subtitle: battle?.name,
        verseGroupId: row._id,
        battleId: group?.battleId,
        battleSlug: battle?.slug ?? group?.battleId,
        lineId: group?.startLineId,
        lineUid: group?.startLineUid,
        lineTimestamp: lineMeta?.timestamp,
      };
    });
  }

  private async mapLineLeaderboardRows(
    rows: Array<{
      _id: LineGroupId;
      count: number;
      targetLineId?: number;
      targetLineUid?: string;
    }>,
  ): Promise<ReferenceLeaderboardEntry[]> {
    if (rows.length === 0) {
      return [];
    }

    const battleIds = [...new Set(rows.map((row) => row._id.battleId))];
    const battles = await this.battleModel
      .find({ _id: { $in: battleIds } })
      .select('_id name slug verses')
      .lean()
      .exec();
    const battleById = new Map(
      battles.map((battle) => [String(battle._id), battle]),
    );

    return rows.map((row, index) => {
      const battle = battleById.get(row._id.battleId);
      const lineMeta = this.resolveLineMeta(
        battle?.verses ?? [],
        row.targetLineId,
        row.targetLineUid ?? row._id.lineKey,
      );
      const snippet = lineMeta?.text
        ? this.truncateText(lineMeta.text)
        : `Line ${row.targetLineId ?? row._id.lineKey}`;

      return {
        rank: index + 1,
        referenceCount: row.count,
        label: snippet,
        subtitle: battle?.name,
        battleId: row._id.battleId,
        battleSlug: battle?.slug ?? row._id.battleId,
        lineId: row.targetLineId ?? lineMeta?.id,
        lineUid: row.targetLineUid ?? lineMeta?.uid,
        lineTimestamp: lineMeta?.timestamp,
      };
    });
  }

  private resolveLineMeta(
    verses: Array<{
      id: number;
      uid?: string;
      text: string;
      timestamp: number;
    }>,
    lineId?: number,
    lineUid?: string,
  ): { id: number; uid?: string; text: string; timestamp: number } | undefined {
    if (lineUid?.trim()) {
      const byUid = verses.find((line) => line.uid === lineUid.trim());
      if (byUid) {
        return byUid;
      }
    }

    if (lineId != null) {
      return verses.find((line) => line.id === lineId);
    }

    return undefined;
  }

  private truncateText(text: string, max = 72): string {
    const trimmed = text.trim();
    if (trimmed.length <= max) {
      return trimmed;
    }

    return `${trimmed.slice(0, max)}…`;
  }

  private toGraphql(
    reference: VerseReferenceEntity & { _id: string },
  ): VerseReference {
    return {
      id: reference._id,
      scope: reference.scope,
      kind: reference.kind,
      lineId: reference.lineId ?? undefined,
      lineUid: reference.lineUid ?? undefined,
      verseGroupId: reference.verseGroupId ?? undefined,
      start: reference.start ?? undefined,
      end: reference.end ?? undefined,
      targetLineId: reference.targetLineId ?? undefined,
      targetLineUid: reference.targetLineUid ?? undefined,
      targetVerseGroupId: reference.targetVerseGroupId ?? undefined,
      targetEmceeId: reference.targetEmceeId ?? undefined,
      targetLeagueId: reference.targetLeagueId ?? undefined,
      targetBattleId: reference.targetBattleId ?? undefined,
      targetEventId: reference.targetEventId ?? undefined,
      externalLabel: reference.externalLabel ?? undefined,
      externalUrl: reference.externalUrl ?? undefined,
    };
  }
}
