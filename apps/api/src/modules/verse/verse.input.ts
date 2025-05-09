import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class CreateVerseInput {
  @Field(() => String)
  _id: string;

  @Field(() => String)
  battle: string;

  @Field(() => String, { nullable: true })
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
