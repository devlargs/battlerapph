import { Field } from '@nestjs/graphql';
import { Prop } from '@nestjs/mongoose';
import { User } from 'src/modules/user/user.model';

export class BaseSchema {
  @Field(() => User)
  @Prop({
    required: true,
    type: String,
    ref: User.name,
  })
  createdBy: User;

  @Field(() => User, { nullable: true })
  @Prop({
    type: String,
    ref: User.name,
  })
  updatedBy: User | null;
}
