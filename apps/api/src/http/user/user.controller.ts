import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { RestAuthGuard } from '../../modules/auth/rest-auth.guard';
import { RecaptchaService } from '../../modules/common/recaptcha/recaptcha.service';
import { User } from '../../modules/user/user.model';
import { UserService } from '../../modules/user/user.service';
import { ChangePasswordDto, UpdateUserInformationDto } from './dto';

@Controller('api/user')
@UseGuards(RestAuthGuard)
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly recaptchaService: RecaptchaService,
  ) {}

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
      'signedInVia',
    ]);
  }

  @Put(':id/updateInformation')
  @UseInterceptors(
    FileInterceptor('image', {
      fileFilter: (_, file, callback) => {
        if (!file.mimetype.match(/^image\/(jpg|jpeg|png|gif|webp)$/)) {
          return callback(
            new BadRequestException('Only image files are allowed'),
            false,
          );
        }
        callback(null, true);
      },
      limits: {
        fileSize: 2 * 1024 * 1024, // 2MB limit
      },
    }),
  )
  async updateUserInformation(
    @Param('id') userId: string,
    @Body() updateDto: UpdateUserInformationDto,
    @Req() req: { user: { id: string } },
    @UploadedFile() image?: Express.Multer.File,
  ): Promise<User> {
    // Verify captcha token
    const isCaptchaValid = await this.recaptchaService.verifyToken(
      updateDto.captchaToken,
    );
    if (!isCaptchaValid) {
      throw new BadRequestException('Invalid captcha token');
    }

    // Ensure user can only update their own information
    if (req.user.id !== userId) {
      throw new BadRequestException('You can only update your own information');
    }

    return this.userService.updateUserInformation(userId, {
      firstName: updateDto.firstName,
      lastName: updateDto.lastName,
      emailAddress: updateDto.emailAddress,
      username: updateDto.username,
      image,
    });
  }

  @Put(':id/changePassword')
  async changePassword(
    @Param('id') userId: string,
    @Body() changePasswordDto: ChangePasswordDto,
    @Req() req: { user: { id: string } },
  ): Promise<{ success: boolean }> {
    // Verify captcha token
    const isCaptchaValid = await this.recaptchaService.verifyToken(
      changePasswordDto.captchaToken,
    );
    if (!isCaptchaValid) {
      throw new BadRequestException('Invalid captcha token');
    }

    // Ensure user can only change their own password
    if (req.user.id !== userId) {
      throw new BadRequestException('You can only change your own password');
    }

    await this.userService.changePassword(
      userId,
      changePasswordDto.currentPassword,
      changePasswordDto.newPassword,
    );

    return { success: true };
  }
}
