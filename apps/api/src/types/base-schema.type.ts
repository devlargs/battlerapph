import { Field } from '@nestjs/graphql';
import { Prop } from '@nestjs/mongoose';
import { Schema } from 'mongoose';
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

  // TODO - This fields can't be rendered in the GraphQL schema
  @Field(() => Date)
  @Prop({ type: Date, default: Date.now })
  createdAt: Schema.Types.Date;

  @Field(() => Date)
  @Prop({ type: Date, default: Date.now })
  updatedAt: Schema.Types.Date;
}
