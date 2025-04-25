import { Type } from '@nestjs/common';
import { Field, ObjectType } from '@nestjs/graphql';

export function EdgeType<T>(NodeClass: Type<T>): any {
  @ObjectType({ isAbstract: true })
  abstract class Edge {
    @Field(() => NodeClass)
    node: T;
  }

  return Edge;
}
