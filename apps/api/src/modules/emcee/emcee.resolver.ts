import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

import { Emcee } from './emcee.model';
import { EmceeService } from './emcee.service';
import {
  CreateEmceeInput,
  ListEmceeInput,
  UpdateEmceeInput,
} from './emcee.input';

@Resolver(() => Emcee)
export class EmceeResolver {
  constructor(private emceeService: EmceeService) {}

  @Query(() => Emcee)
  async emcee(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.emceeService.getById(_id);
  }

  @Query(() => [Emcee])
  async emcees(@Args('filters', { nullable: true }) filters?: ListEmceeInput) {
    return this.emceeService.list(filters);
  }

  @Mutation(() => Emcee)
  async createEmcee(@Args('input') input: CreateEmceeInput) {
    return this.emceeService.create(input);
  }

  @Mutation(() => Boolean)
  async deleteEmcee(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    this.emceeService.delete(_id);
    return true;
  }

  @Mutation(() => Emcee)
  async updateEmcee(
    @Args('input') input: UpdateEmceeInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
  ) {
    return this.emceeService.update(input, id);
  }
}
