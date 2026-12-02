import {
  Args,
  Context,
  Field,
  Mutation,
  ObjectType,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

import { ValidationError } from '@nestjs/apollo';
import { UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PREFIXES } from 'src/constants/prefixes';
import { GraphQLAuthGuard } from 'src/guards/auth.guard';
import { createImageResolver } from 'src/mixins/image-resolver.mixin';
import { ConnectionType, EdgeType } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { BattleRecordService } from '../battle-record/battle-record.service';
import { Reppin } from '../reppin/reppin.model';
import { Technique } from '../technique/technique.model';
import { User } from '../user/user.model';
import {
  CreateEmceeInput,
  EmceeFilterInput,
  UpdateEmceeInput,
} from './emcee.input';
import { Emcee, EmceeDocument, Hometown } from './emcee.model';
import { EmceeService } from './emcee.service';

@ObjectType()
export class EmceeDetails {
  @Field(() => String, { nullable: true })
  shortDescription?: string;

  @Field(() => String, { nullable: true })
  longDescription?: string;

  @Field(() => [Hometown], { nullable: true })
  hometown?: Hometown[];
}

@ObjectType()
export class EmceeEdge extends EdgeType(Emcee) {}

@ObjectType()
export class EmceeConnection extends ConnectionType(EmceeEdge) {}

@Resolver(() => Emcee)
export class EmceeResolver {
  constructor(
    private readonly emceeService: EmceeService,
    private readonly battleRecordService: BattleRecordService,
    private readonly configService: ConfigService,
  ) {}

  @Query(() => Emcee)
  emcee(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.emceeService.getById(_id);
  }

  @Query(() => EmceeConnection)
  emcees(@Args('filters', { nullable: true }) filters?: EmceeFilterInput) {
    return this.emceeService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Emcee)
  createEmcee(
    @Args('input') input: CreateEmceeInput,
    @Context() ctx: GraphQLContext,
  ) {
    const createdBy = ctx.req.user.id;
    return this.emceeService.create({ ...input, createdBy });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  deleteEmcee(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    return this.emceeService.delete(_id, ctx.req.user.email);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Emcee)
  updateEmcee(
    @Args('input') input: UpdateEmceeInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    const updatedBy = input.updatedBy ?? ctx.req.user.id;
    return this.emceeService.update({ ...input, updatedBy }, id);
  }

  @Query(() => Emcee)
  getEmceeBySlug(@Args('slug', { type: () => String }) slug: string) {
    return this.emceeService.getBySlug(slug);
  }

  @Query(() => EmceeDetails)
  getEmceeById(
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
  ) {
    return this.emceeService.getDetailsById(id);
  }

  @Query(() => [Emcee])
  getEmceesById(@Args('ids', { type: () => [String] }) ids: string[]) {
    const invalidIds = ids.filter((id) => !id.startsWith(PREFIXES.emcee));
    if (invalidIds.length > 0) {
      throw new ValidationError(
        `Invalid emcee IDs: ${invalidIds.join(
          ', ',
        )}. Emcee IDs must start with '${PREFIXES.emcee}'`,
      );
    }

    return this.emceeService.getByIds(ids);
  }

  @ResolveField(() => User)
  async createdBy(@Parent() emcee: EmceeDocument) {
    await emcee.populate({ path: 'createdBy', model: User.name });
    return emcee.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() emcee: EmceeDocument) {
    await emcee.populate({ path: 'updatedBy', model: User.name });
    return emcee.updatedBy ?? null;
  }

  @ResolveField(() => [Reppin], { nullable: true })
  async reppin(@Parent() emcee: EmceeDocument) {
    await emcee.populate({ path: 'reppin', model: Reppin.name });
    return emcee.reppin ?? [];
  }

  @ResolveField(() => [Technique], { nullable: true })
  async techniques(@Parent() emcee: EmceeDocument) {
    await emcee.populate({ path: 'techniques', model: Technique.name });
    return emcee.techniques ?? [];
  }

  @ResolveField(() => Number)
  async wins(@Parent() emcee: EmceeDocument) {
    const stats = await this.battleRecordService.emceeStats(emcee._id);
    return stats.overall.wins;
  }

  @ResolveField(() => Number)
  async losses(@Parent() emcee: EmceeDocument) {
    const stats = await this.battleRecordService.emceeStats(emcee._id);
    return stats.overall.losses;
  }

  @ResolveField(() => Number)
  async winRate(@Parent() emcee: EmceeDocument) {
    const stats = await this.battleRecordService.emceeStats(emcee._id);
    return stats.overall.winRate;
  }

  @ResolveField(() => Boolean)
  isComplete(@Parent() emcee: EmceeDocument) {
    return emcee.isComplete ?? false;
  }

  @ResolveField(() => String, { nullable: true })
  image(@Parent() emcee: EmceeDocument) {
    return createImageResolver(this.configService).call(this, emcee);
  }
}
