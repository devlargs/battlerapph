import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class CreateVerseInput {
  @Field(() => String)
  battle: string;

  @Field(() => String)
  verse: string;

  @Field(() => String, { nullable: true })
  createdBy: string;
}

@InputType()
export class UpdateVerseInput {
  @Field(() => String)
  verse: string;

  @Field(() => String, { nullable: true })
  updatedBy: string;
}
