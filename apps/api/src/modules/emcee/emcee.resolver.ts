import { Args, Mutation, ObjectType, Query, Resolver } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

import { UseGuards } from '@nestjs/common';
import { ConnectionType, EdgeType, FilterInput } from 'src/types';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { CreateEmceeInput, UpdateEmceeInput } from './emcee.input';
import { Emcee } from './emcee.model';
import { EmceeService } from './emcee.service';

@ObjectType()
export class EmceeEdge extends EdgeType(Emcee) {}

@ObjectType()
export class EmceeConnection extends ConnectionType(EmceeEdge) {}

@Resolver(() => Emcee)
export class EmceeResolver {
  constructor(private emceeService: EmceeService) {}

  @Query(() => Emcee)
  async emcee(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.emceeService.getById(_id);
  }

  @Query(() => EmceeConnection)
  async emcees(@Args('filters', { nullable: true }) filters?: FilterInput) {
    return this.emceeService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Emcee)
  async createEmcee(@Args('input') input: CreateEmceeInput) {
    return this.emceeService.create(input);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  async deleteEmcee(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    this.emceeService.delete(_id);
    return true;
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Emcee)
  async updateEmcee(
    @Args('input') input: UpdateEmceeInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
  ) {
    return this.emceeService.update(input, id);
  }
}
