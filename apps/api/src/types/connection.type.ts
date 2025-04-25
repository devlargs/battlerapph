import { Type } from '@nestjs/common';
import { Field, ObjectType } from '@nestjs/graphql';
import { PageInfo } from './page-info.type';

export function ConnectionType<T>(EdgeClass: Type<T>): any {
  @ObjectType({ isAbstract: true })
  abstract class Connection {
    @Field(() => [EdgeClass])
    edges: T[];

    @Field(() => PageInfo)
    pageInfo: PageInfo;
  }

  return Connection;
}
