import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class LoginUserInput {
  @Field()
  emailAddress: string;

  @Field()
  password: string;
}

@InputType()
export class LoginWithGoogleInput {
  @Field(() => String)
  idToken: string;
}
