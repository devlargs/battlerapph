import { Field, ObjectType } from '@nestjs/graphql';
import { ConnectionType, EdgeType } from 'src/types';
import { Contact } from './contact.model';

@ObjectType()
export class ContactEdge extends EdgeType(Contact) {}

@ObjectType()
export class ContactConnection extends ConnectionType(ContactEdge) {}

@ObjectType()
export class ContactSuccessResponse {
  @Field(() => Boolean)
  success: boolean;
}
