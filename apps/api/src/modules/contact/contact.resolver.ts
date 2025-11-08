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
import { Schema as MongooseSchema } from 'mongoose';
import { GraphQLAuthGuard } from 'src/guards/auth.guard';
import { GraphQLContext } from 'src/types/context';
import { ClientIp } from '../common/ip/ip.decorator';
import { User } from '../user/user.model';
import { ContactFilterInput, CreateContactInput } from './contact.input';
import { Contact, ContactDocument } from './contact.model';
import { ContactService } from './contact.service';
import { ContactConnection, ContactSuccessResponse } from './contact.types';

@Resolver(() => Contact)
export class ContactResolver {
  constructor(private readonly contactService: ContactService) {}

  @Mutation(() => ContactSuccessResponse)
  async createContact(
    @Args('input') input: CreateContactInput,
    @ClientIp() ipAddress: string,
  ) {
    await this.contactService.create(input, ipAddress);
    return { success: true };
  }

  @UseGuards(GraphQLAuthGuard)
  @Query(() => Contact)
  contact(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.contactService.getById(_id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Query(() => ContactConnection)
  contacts(@Args('filters', { nullable: true }) filters?: ContactFilterInput) {
    return this.contactService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Contact)
  archiveContact(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    return this.contactService.archive(_id, ctx.req.user.email);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  deleteContact(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    return this.contactService.delete(_id, ctx.req.user.email);
  }

  @ResolveField(() => User, { nullable: true })
  async createdBy(@Parent() contact: ContactDocument) {
    await contact.populate({ path: 'createdBy', model: User.name });
    return contact.createdBy ?? null;
  }
}
