import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { RestAuthGuard } from '../../modules/auth/rest-auth.guard';
import { User } from '../../modules/user/user.model';
import { UserService } from '../../modules/user/user.service';

@Controller('api/user')
@UseGuards(RestAuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get(':id')
  async getUserById(@Param('id') id: string): Promise<User> {
    return this.userService.getById(id, [
      'image',
      'emailAddress',
      'role',
      'username',
      'firstName',
      'lastName',
      '_id',
      'imageBlurHash',
    ]);
  }
}
