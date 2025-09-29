import { Module } from '@nestjs/common';
import { RoleModule } from './role/role.module';

@Module({
  imports: [RoleModule],
  exports: [RoleModule],
})
export class CommonModule {}
