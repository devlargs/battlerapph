import { Optional } from '@nestjs/common';
import {
  Args,
  Context,
  Mutation,
  ObjectType,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PREFIXES } from 'src/constants/prefixes';
import { GraphQLAuthGuard } from 'src/guards/auth.guard';
import { createImageResolver } from 'src/mixins/image-resolver.mixin';
import { ConnectionType, EdgeType } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { Emcee, EmceeDocument } from '../emcee/emcee.model';
import { Event } from '../event/event.model';
import { JudgeService } from '../judge/judge.service';
import { User } from '../user/user.model';
import { VerseStatus } from './battle.enum';
import {
  BattleFilterInput,
  CreateBattleInput,
  RecentBattlesWithVersesInput,
  UpdateBattleInput,
  UpdateBattleJudgesInput,
  LineRhymeTagInput,
  VerseGroupInput,
  VerseLineInput,
  VerseReferenceInput,
} from './battle.input';
import { Battle, BattleDocument } from './battle.model';
import { BattleService } from './battle.service';
import { JudgingEntry, VerseGroup, VerseReference } from './battle.type';

@ObjectType()
export class BattleEdge extends EdgeType(Battle) {}

@ObjectType()
export class BattleConnection extends ConnectionType(BattleEdge) {}

@Resolver(() => Battle)
export class BattleResolver {
  constructor(
    private battleService: BattleService,
    private readonly configService: ConfigService,
    @Optional() private judgeService?: JudgeService,
    @InjectModel(Emcee.name)
    @Optional()
    private emceeModel?: Model<EmceeDocument>,
  ) {}

  @Query(() => Battle)
  async battle(@Args('_id', { type: () => String }) _id: string) {
    return this.battleService.getById(_id);
  }

  @Query(() => BattleConnection)
  battles(@Args('filters', { nullable: true }) filters?: BattleFilterInput) {
    return this.battleService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Battle)
  createBattle(
    @Args('input') input: CreateBattleInput,
    @Context() ctx: GraphQLContext,
  ) {
    return this.battleService.create(input, ctx.req.user.id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  deleteBattle(
    @Args('id', { type: () => String }) _id: string,
    @Context() ctx: GraphQLContext,
  ) {
    return this.battleService.delete(_id, ctx.req.user.email);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Battle)
  updateBattle(
    @Args('input') input: UpdateBattleInput,
    @Args('id', { type: () => String }) id: string,
    @Context() ctx: GraphQLContext,
  ) {
    return this.battleService.update(input, id, ctx.req.user.id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  updateBattleJudges(
    @Args('input') input: UpdateBattleJudgesInput,
    @Context() ctx: GraphQLContext,
  ) {
    return this.battleService.updateJudges(input, ctx.req.user.id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  updateBattleStatus(
    @Args('id', { type: () => String }) id: string,
    @Args('status', { type: () => VerseStatus }) status: VerseStatus,
    @Context() ctx: GraphQLContext,
  ) {
    return this.battleService.updateStatus(id, status, ctx.req.user.id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  updateBattleVerse(
    @Args('id', { type: () => String }) id: string,
    @Args('verse', { type: () => String }) verse: string,
    @Context() ctx: GraphQLContext,
    @Args('updatedBy', { type: () => String, nullable: true })
    updatedBy?: string,
  ) {
    return this.battleService.updateVerse(
      id,
      verse,
      updatedBy || ctx.req.user.id,
    );
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  updateBattleVerses(
    @Args('id', { type: () => String }) id: string,
    @Args('verses', { type: () => [VerseLineInput] }) verses: VerseLineInput[],
    @Context() ctx: GraphQLContext,
    @Args('verseGroups', { type: () => [VerseGroupInput], nullable: true })
    verseGroups?: VerseGroupInput[] | null,
    @Args('rhymeTags', { type: () => [LineRhymeTagInput], nullable: true })
    rhymeTags?: LineRhymeTagInput[] | null,
    @Args('references', { type: () => [VerseReferenceInput], nullable: true })
    references?: VerseReferenceInput[] | null,
  ) {
    return this.battleService.updateVerses(
      id,
      verses,
      ctx.req.user.id,
      verseGroups,
      rhymeTags,
      references,
    );
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  generateVerse(
    @Args('id', { type: () => String }) id: string,
    @Context() ctx: GraphQLContext,
  ) {
    return this.battleService.generateVerse(
      id,
      ctx.req.user.email,
      ctx.req.user.id,
    );
  }

  @ResolveField(() => User)
  async createdBy(@Parent() battle: BattleDocument) {
    await battle.populate({ path: 'createdBy', model: User.name });
    return battle.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() battle: BattleDocument) {
    await battle.populate({ path: 'updatedBy', model: User.name });
    return battle.updatedBy ?? null;
  }

  @ResolveField(() => [Emcee])
  async emcees(@Parent() battle: BattleDocument) {
    await battle.populate({ path: 'emcees', model: Emcee.name });
    return battle.emcees;
  }

  @ResolveField(() => [Emcee], { nullable: true })
  async winners(@Parent() battle: BattleDocument) {
    await battle.populate({ path: 'winners', model: Emcee.name });
    return battle.winners;
  }

  @ResolveField(() => Event)
  async event(@Parent() battle: BattleDocument) {
    await battle.populate({ path: 'event', model: Event.name });
    return battle.event;
  }

  @ResolveField(() => [JudgingEntry])
  async judging(@Parent() battle: BattleDocument) {
    const judging = (battle as any).judging || [];
    if (!judging.length) return [];

    const judgeIds: string[] = judging.map((j) => j.judgeId);
    const emceeIds = judgeIds.filter((id) => id.startsWith(PREFIXES.emcee));
    const createdJudgeIds = judgeIds.filter((id) =>
      id.startsWith(PREFIXES.judge),
    );

    const emcees = await this.emceeModel.find({ _id: { $in: emceeIds } });
    const judges = await this.judgeService.getByIds(createdJudgeIds);

    const emceeMap = new Map<string, { _id: string; alias: string }>();
    const judgeMap = new Map<string, { _id: string; name: string }>();

    (emcees || []).forEach((e: any) =>
      emceeMap.set(e._id.toString(), { _id: e._id.toString(), alias: e.alias }),
    );
    (judges || []).forEach((j) =>
      judgeMap.set(j._id.toString(), { _id: j._id.toString(), name: j.name }),
    );

    return judging.map((entry) => {
      const id = entry.judgeId;
      const isEmcee = id.startsWith(PREFIXES.emcee);
      const judgeData = isEmcee ? emceeMap.get(id) : judgeMap.get(id);

      const alias = isEmcee
        ? (judgeData as { _id: string; alias: string } | undefined)?.alias
        : (judgeData as { _id: string; name: string } | undefined)?.name;
      return {
        judge: { id, alias },
        content: entry.content,
        votedFor: entry.votedFor,
      };
    });
  }

  @Query(() => Battle)
  async getBattleBySlug(@Args('slug', { type: () => String }) slug: string) {
    return this.battleService.getBattleBySlug(slug);
  }

  // CUSTOM QUERIES
  @Query(() => [Battle])
  async getEmceeBattles(
    @Args('emceeId', { type: () => String }) emceeId: string,
  ) {
    return this.battleService.getBattlesByEmcee(emceeId);
  }

  @Query(() => [Battle])
  async getEventBattles(
    @Args('eventId', { type: () => String }) eventId: string,
  ) {
    return this.battleService.getBattlesByEvent(eventId);
  }

  @Query(() => [Battle])
  async recentBattlesWithVerses(
    @Args('input', { nullable: true }) input?: RecentBattlesWithVersesInput,
  ): Promise<Battle[]> {
    return this.battleService.getRecentBattlesWithVerses(
      input?.league,
      input?.limit,
    );
  }

  @ResolveField(() => String, { nullable: true })
  image(@Parent() battle: BattleDocument) {
    return createImageResolver(this.configService).call(this, battle);
  }

  @ResolveField(() => Boolean)
  isComplete(@Parent() battle: BattleDocument) {
    return battle.isComplete ?? false;
  }

  @ResolveField(() => Boolean)
  verseIsComplete(@Parent() battle: BattleDocument) {
    return battle.verseIsComplete ?? false;
  }

  @ResolveField(() => [VerseGroup], { nullable: true })
  verseGroups(@Parent() battle: BattleDocument) {
    return this.battleService.getVerseGroupsForBattle(battle._id);
  }

  @ResolveField(() => [VerseReference], { nullable: true })
  references(@Parent() battle: BattleDocument) {
    return this.battleService.getReferencesForBattle(battle._id);
  }
}
