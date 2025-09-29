import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../../user/user.model';
import { RoleGuard } from './role.guard';
import { RoleService } from './role.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  providers: [RoleService, RoleGuard],
  exports: [RoleService, RoleGuard],
})
export class RoleModule {}
