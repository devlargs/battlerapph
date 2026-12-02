import {
  Args,
  Context,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';

import { UseGuards } from '@nestjs/common';
import { GraphQLAuthGuard } from 'src/guards/auth.guard';
import { GraphQLContext } from 'src/types/context';
import { User } from '../user/user.model';
import {
  SiteSettingFilterInput,
  UpdateSiteSettingInput,
} from './site-settings.input';
import { SiteSettings, SiteSettingsDocument } from './site-settings.model';
import { SiteSettingsService } from './site-settings.service';

@Resolver(() => SiteSettings)
export class SiteSettingsResolver {
  constructor(private readonly siteSettingsService: SiteSettingsService) {}

  @Query(() => SiteSettings)
  siteSetting(@Args('_id', { type: () => String }) _id: string) {
    return this.siteSettingsService.getById(_id);
  }

  @Query(() => [SiteSettings])
  siteSettings(
    @Args('filters', { nullable: true }) filters?: SiteSettingFilterInput,
  ) {
    return this.siteSettingsService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => SiteSettings)
  updateSiteSetting(
    @Args('input') input: UpdateSiteSettingInput,
    @Args('id', { type: () => String }) id: string,
    @Context() ctx: GraphQLContext,
  ) {
    const updatedBy = ctx.req.user.id;
    return this.siteSettingsService.update({ ...input, updatedBy }, id);
  }

  @ResolveField(() => User)
  async createdBy(@Parent() siteSetting: SiteSettingsDocument) {
    await siteSetting.populate({ path: 'createdBy', model: User.name });
    return siteSetting.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() siteSetting: SiteSettingsDocument) {
    await siteSetting.populate({ path: 'updatedBy', model: User.name });
    return siteSetting.updatedBy ?? null;
  }
}
