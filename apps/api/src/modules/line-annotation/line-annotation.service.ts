import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { extractYouTubeVideoID } from 'largs-utils';
import { Model } from 'mongoose';
import { stripSensitiveUserFields } from 'src/utils/stripSensitiveUserFields';
import { Battle, BattleDocument } from '../battle/battle.model';
import { VerseLine } from '../battle/battle.type';
import { User } from '../user/user.model';
import { CreateLineAnnotationDto } from './line-annotation.dto';
import {
  LineAnnotation,
  LineAnnotationDocument,
} from './line-annotation.model';
import {
  LineAnnotationItem,
  LineAnnotationsByYoutubeResponse,
} from './line-annotation.types';

const AUTHOR_SELECT = 'username firstName lastName';

@Injectable()
export class LineAnnotationService {
  constructor(
    @InjectModel(LineAnnotation.name)
    private lineAnnotationModel: Model<LineAnnotationDocument>,
    @InjectModel(Battle.name)
    private battleModel: Model<BattleDocument>,
  ) {}

  async create(
    input: CreateLineAnnotationDto,
    createdBy: string,
  ): Promise<LineAnnotationItem> {
    const battle = await this.findBattleByYoutubeId(input.youtubeId);
    if (!battle) {
      throw new NotFoundException(
        `Battle not found for YouTube ID: ${input.youtubeId}`,
      );
    }

    const line = this.resolveVerseLine(battle.verses ?? [], input);
    if (!line) {
      throw new NotFoundException('Verse line not found on this battle');
    }

    const body = input.body.trim();
    if (!body) {
      throw new BadRequestException('Annotation body is required');
    }

    if (input.start < 0 || input.end <= input.start) {
      throw new BadRequestException('Invalid annotation span');
    }

    if (input.end > line.text.length) {
      throw new BadRequestException(
        'Annotation span exceeds the verse line length',
      );
    }

    const lineUid = line.uid?.trim();
    if (!lineUid) {
      throw new BadRequestException(
        'This verse line is missing a stable uid. Re-save battle verses first.',
      );
    }

    const annotation = await this.lineAnnotationModel.create({
      battleId: battle._id.toString(),
      lineUid,
      lineId: line.id,
      start: input.start,
      end: input.end,
      body,
      createdBy,
    });

    const populated = await annotation.populate<{ createdBy: User }>(
      'createdBy',
      AUTHOR_SELECT,
    );

    return this.toResponseItem(populated);
  }

  async getByYoutubeId(
    rawYoutubeId: string,
  ): Promise<LineAnnotationsByYoutubeResponse> {
    const battle = await this.findBattleByYoutubeId(rawYoutubeId);
    if (!battle) {
      throw new NotFoundException(
        `Battle not found for YouTube ID: ${rawYoutubeId}`,
      );
    }

    const annotations = await this.lineAnnotationModel
      .find({ battleId: battle._id.toString() })
      .sort({ createdAt: 1 })
      .populate<{ createdBy: User }>('createdBy', AUTHOR_SELECT)
      .exec();

    return {
      annotations: annotations.map((annotation) =>
        this.toResponseItem(annotation),
      ),
    };
  }

  private resolveVerseLine(
    verses: VerseLine[],
    input: CreateLineAnnotationDto,
  ): VerseLine | undefined {
    if (input.lineUid?.trim()) {
      const byUid = verses.find((line) => line.uid === input.lineUid?.trim());
      if (byUid) {
        return byUid;
      }
    }

    if (input.lineId != null) {
      return verses.find((line) => line.id === input.lineId);
    }

    return undefined;
  }

  private toResponseItem(
    annotation: LineAnnotationDocument & { createdBy: User },
  ): LineAnnotationItem {
    const author = stripSensitiveUserFields(
      annotation.createdBy,
    ) as LineAnnotationItem['author'];

    return {
      _id: annotation._id.toString(),
      battleId: annotation.battleId,
      lineUid: annotation.lineUid,
      lineId: annotation.lineId,
      start: annotation.start,
      end: annotation.end,
      body: annotation.body,
      createdAt: new Date(String(annotation.createdAt)),
      author: {
        _id: author._id,
        username: author.username,
        firstName: author.firstName,
        lastName: author.lastName,
      },
    };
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

    return this.battleModel
      .findOne({
        youtubeVideoUrls: { $regex: youtubeId, $options: 'i' },
      })
      .exec();
  }
}
