import { ValidationError } from '@nestjs/apollo';
import { UseGuards } from '@nestjs/common';
import {
  Args,
  Context,
  Mutation,
  ObjectType,
  Query,
  Resolver,
} from '@nestjs/graphql';
import { PREFIXES } from 'src/constants/prefixes';
import { GraphQLAuthGuard } from 'src/guards/auth.guard';
import { ConnectionType, EdgeType } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import {
  CreateJudgeInput,
  JudgeFilterInput,
  UpdateJudgeInput,
} from './judge.input';
import { Judge } from './judge.model';
import { JudgeService } from './judge.service';

@ObjectType()
export class JudgeEdge extends EdgeType(Judge) {}

@ObjectType()
export class JudgeConnection extends ConnectionType(JudgeEdge) {}

@Resolver(() => Judge)
export class JudgeResolver {
  constructor(private judgeService: JudgeService) {}

  @Query(() => JudgeConnection)
  judges(@Args('filters', { nullable: true }) filters?: JudgeFilterInput) {
    return this.judgeService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Judge)
  createJudge(
    @Args('input') input: CreateJudgeInput,
    @Context() ctx: GraphQLContext,
  ) {
    const createdBy = ctx.req.user.id;
    return this.judgeService.create({ ...input, createdBy });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Judge)
  updateJudge(
    @Args('input') input: UpdateJudgeInput,
    @Args('id', { type: () => String }) id: string,
  ) {
    return this.judgeService.update(input, id);
  }

  @Query(() => [Judge])
  getJudgesById(@Args('ids', { type: () => [String] }) ids: string[]) {
    const invalidIds = ids.filter((id) => !id.startsWith(PREFIXES.judge));
    if (invalidIds.length > 0) {
      throw new ValidationError(
        `Invalid judge IDs: ${invalidIds.join(
          ', ',
        )}. Judge IDs must start with '${PREFIXES.judge}'`,
      );
    }

    return this.judgeService.getByIds(ids);
  }
}
