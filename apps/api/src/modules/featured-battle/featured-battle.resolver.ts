import { UseGuards } from '@nestjs/common';
import {
  Args,
  Context,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { GraphQLAuthGuard } from 'src/guards/auth.guard';
import { GraphQLContext } from 'src/types/context';
import { Battle } from '../battle/battle.model';
import { Emcee } from '../emcee/emcee.model';
import { Event } from '../event/event.model';
import { League } from '../league/league.model';
import { User } from '../user/user.model';
import { SetFeaturedBattleInput } from './featured-battle.input';
import {
  FeaturedBattle,
  FeaturedBattleDocument,
} from './featured-battle.model';
import { FeaturedBattleService } from './featured-battle.service';

@Resolver(() => FeaturedBattle)
export class FeaturedBattleResolver {
  constructor(private readonly featuredBattleService: FeaturedBattleService) {}

  @Query(() => [FeaturedBattle])
  featuredBattles() {
    return this.featuredBattleService.list();
  }

  @Query(() => FeaturedBattle, { nullable: true })
  featuredBattleOfMonth(
    @Args('monthYear', { type: () => String, nullable: true })
    monthYear?: string,
  ) {
    return this.featuredBattleService.getByMonthYear(monthYear);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => FeaturedBattle)
  setFeaturedBattle(
    @Args('input') input: SetFeaturedBattleInput,
    @Context() ctx: GraphQLContext,
  ) {
    return this.featuredBattleService.setFeaturedBattle(input, ctx.req.user.id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  deleteFeaturedBattle(@Args('id', { type: () => String }) id: string) {
    return this.featuredBattleService.delete(id);
  }

  @ResolveField(() => Battle)
  async battle(@Parent() featured: FeaturedBattleDocument) {
    await featured.populate({
      path: 'battle',
      model: Battle.name,
      populate: [
        { path: 'emcees', model: Emcee.name },
        {
          path: 'event',
          model: Event.name,
          populate: { path: 'league', model: League.name },
        },
      ],
    });
    return featured.battle;
  }

  @ResolveField(() => User)
  async createdBy(@Parent() featured: FeaturedBattleDocument) {
    await featured.populate({ path: 'createdBy', model: User.name });
    return featured.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() featured: FeaturedBattleDocument) {
    await featured.populate({ path: 'updatedBy', model: User.name });
    return featured.updatedBy ?? null;
  }
}
