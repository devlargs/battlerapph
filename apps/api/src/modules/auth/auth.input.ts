import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class AuthInput {
  @Field()
  emailAddress: string;

  @Field()
  password: string;
}
