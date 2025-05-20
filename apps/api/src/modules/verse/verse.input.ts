import { Field, InputType } from '@nestjs/graphql';
import { DocumentStatus } from 'src/types/document-status.enum.type';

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
  @Field(() => String, { nullable: true })
  verse: string;

  @Field(() => DocumentStatus, { nullable: true })
  status: DocumentStatus;

  @Field(() => String, { nullable: true })
  updatedBy: string;
}
