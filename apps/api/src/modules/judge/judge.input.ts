import { Field, InputType, Int } from '@nestjs/graphql';
import { StringFilterInput } from 'src/types/filter.type';

@InputType()
export class CreateJudgeInput {
    @Field(() => String)
    name: string;
}

@InputType()
export class UpdateJudgeInput {
    @Field(() => String, { nullable: true })
    name: string;

    @Field(() => String, { nullable: true })
    updatedBy: string;
}

@InputType()
export class JudgeFilterInput {
    @Field(() => Int, { nullable: true })
    page?: number;

    @Field(() => Int, { nullable: true })
    limit?: number;

    @Field(() => StringFilterInput, { nullable: true })
    name?: StringFilterInput;

    @Field(() => String, { nullable: true })
    sortBy?: 'name' | 'createdAt';

    @Field(() => String, { nullable: true })
    sortOrder?: 'asc' | 'desc';
}
