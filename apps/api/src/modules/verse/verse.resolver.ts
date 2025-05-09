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
import { Schema as MongooseSchema } from 'mongoose';

import { UseGuards } from '@nestjs/common';
import { ConnectionType, EdgeType, FilterInput } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { Battle } from '../battle/battle.model';
import { User } from '../user/user.model';
import { CreateVerseInput, UpdateVerseInput } from './verse.input';
import { Verse, VerseDocument } from './verse.model';
import { VerseService } from './verse.service';

@ObjectType()
export class VerseEdge extends EdgeType(Verse) {}

@ObjectType()
export class VerseConnection extends ConnectionType(VerseEdge) {}

@Resolver(() => Verse)
export class VerseResolver {
  constructor(private readonly verseService: VerseService) {}

  @Query(() => Verse)
  async verse(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.verseService.getById(_id);
  }

  @Query(() => VerseConnection)
  async verses(@Args('filters', { nullable: true }) filters?: FilterInput) {
    return this.verseService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Verse)
  async createVerse(
    @Args('input') input: CreateVerseInput,
    @Context() ctx: GraphQLContext,
  ) {
    return this.verseService.create({
      ...input,
      createdBy: ctx.req.user.id,
    });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  async deleteVerse(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    const data = await this.verseService.delete(_id.toString());
    return Boolean(data.deletedCount);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Verse)
  async updateVerse(
    @Args('input') input: UpdateVerseInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    return this.verseService.update(
      { ...input, updatedBy: ctx.req.user.id },
      id,
    );
  }

  @ResolveField(() => User)
  async createdBy(@Parent() verse: VerseDocument) {
    await verse.populate({ path: 'createdBy', model: User.name });
    return verse.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() verse: VerseDocument) {
    await verse.populate({ path: 'updatedBy', model: User.name });
    return verse.updatedBy ?? null;
  }

  @ResolveField(() => Battle)
  async battle(@Parent() verse: VerseDocument) {
    await verse.populate({ path: 'battle', model: Battle.name });
    return verse.battle ?? null;
  }
}
