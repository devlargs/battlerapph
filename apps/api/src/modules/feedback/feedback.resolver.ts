import { Ip, UseGuards } from '@nestjs/common';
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
import { ConnectionType, EdgeType } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { User } from '../user/user.model';
import {
  CreateFeedbackInput,
  FeedbackFilterInput,
  UpdateFeedbackInput,
} from './feedback.input';
import { Feedback, FeedbackDocument, FeedbackStatus } from './feedback.model';
import { FeedbackService } from './feedback.service';

@ObjectType()
export class FeedbackEdge extends EdgeType(Feedback) {}

@ObjectType()
export class FeedbackConnection extends ConnectionType(FeedbackEdge) {}

@ObjectType()
export class FeedbackStatsResponse {
  @Field(() => Number)
  total: number;

  @Field(() => Number)
  emcee: number;

  @Field(() => Number)
  battle: number;

  @Field(() => Number)
  verse: number;

  @Field(() => Number)
  league: number;

  @Field(() => Number)
  location: number;
}

@Resolver(() => Feedback)
export class FeedbackResolver {
  constructor(private readonly feedbackService: FeedbackService) {}

  @UseGuards(GraphQLAuthGuard)
  @Query(() => Feedback)
  feedback(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.feedbackService.getById(_id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Query(() => FeedbackConnection)
  feedbacks(
    @Args('filters', { nullable: true }) filters?: FeedbackFilterInput,
  ) {
    return this.feedbackService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Feedback)
  createFeedback(
    @Args('input') input: CreateFeedbackInput,
    @Context() ctx: GraphQLContext,
    @Ip() clientIp: string,
  ) {
    const createdBy = ctx.req.user.id;
    const ipAddress = clientIp || ctx.req.ip;
    return this.feedbackService.create({ ...input, createdBy }, ipAddress);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  deleteFeedback(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    return this.feedbackService.delete(_id, ctx.req.user.email);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Feedback)
  updateFeedback(
    @Args('input') input: UpdateFeedbackInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    const updatedBy = ctx.req.user.id;
    return this.feedbackService.update({ ...input, updatedBy }, id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Feedback)
  updateFeedbackStatus(
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Args('status', { type: () => FeedbackStatus }) status: FeedbackStatus,
    @Context() ctx: GraphQLContext,
  ) {
    const updatedBy = ctx.req.user.id;
    return this.feedbackService.updateStatus(status, id, updatedBy);
  }

  @UseGuards(GraphQLAuthGuard)
  @Query(() => FeedbackStatsResponse)
  async getFeedbackStats() {
    const [total, emcee, battle, verse, league, location] = await Promise.all([
      this.feedbackService.countDocuments(),
      this.feedbackService.countByPage('emcee'),
      this.feedbackService.countByPage('battle'),
      this.feedbackService.countByPage('verse'),
      this.feedbackService.countByPage('league'),
      this.feedbackService.countByPage('location'),
    ]);

    return {
      total,
      emcee,
      battle,
      verse,
      league,
      location,
    };
  }

  @ResolveField(() => User, { nullable: true })
  async createdBy(@Parent() feedback: FeedbackDocument) {
    await feedback.populate({ path: 'createdBy', model: User.name });
    return feedback.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() feedback: FeedbackDocument) {
    await feedback.populate({ path: 'updatedBy', model: User.name });
    return feedback.updatedBy ?? null;
  }

  @ResolveField(() => String, { nullable: true })
  async slug(@Parent() feedback: FeedbackDocument) {
    return this.feedbackService.getSlugByPageAndId(
      feedback.page,
      feedback.pageId,
    );
  }
}
