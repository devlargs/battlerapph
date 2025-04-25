import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class LoginUserInput {
  @Field()
  emailAddress: string;

  @Field()
  password: string;
}
