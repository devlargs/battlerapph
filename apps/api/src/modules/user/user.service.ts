import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { FilterInput, SignedInVia } from 'src/types';
import {
  FileOperationError,
  ForbiddenError,
  ResourceNotFoundError,
  ValidationError,
} from 'src/types/errors';
import { buildImageUrl } from 'src/utils/buildImageUrl';
import { generateHashBlur } from 'src/utils/generateHashBlur';
import { generateUniqueUsername } from 'src/utils/generateUsername';
import { getImageFile } from 'src/utils/getImageFile';
import { paginateList } from 'src/utils/paginateList';
import { RoleService } from '../common/role/role.service';
import { S3Service } from '../s3/s3.service';
import { CreateUserInput, UpdateUserInput } from './user.input';
import { User, UserDocument } from './user.model';
import { UserConnection } from './user.resolver';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private configService: ConfigService,
    private s3Service: S3Service,
    private roleService: RoleService,
    private httpService: HttpService,
  ) {}

  async create(input: CreateUserInput) {
    const existingUser = await this.userModel.findOne({
      emailAddress: input.emailAddress,
    });
    if (existingUser) {
      throw new ValidationError('Email address already exists');
    }

    if (input.password !== input.confirmPassword) {
      throw new ValidationError('Password and confirm password do not match');
    }

    const salt = parseInt(this.configService.get('BCRYPT_SALT_ROUNDS'));
    const password = await bcrypt.hash(input.password, salt);

    // Generate unique username if not provided
    let username = input.username;
    if (!username) {
      username = await this.generateUniqueUsername(input.emailAddress);
    }

    const response = new this.userModel({
      ...input,
      password,
      username,
      signedInVia: SignedInVia.DEFAULT,
      createdBy: null, // Will be set after save
    });

    const saved = await response.save();

    // Set self as createdBy for DEFAULT users
    await this.userModel.updateOne(
      { _id: saved._id },
      { $set: { createdBy: saved._id } },
    );

    return saved;
  }

  async createFromAuthProvider(input: {
    emailAddress: string;
    firstName?: string;
    lastName?: string;
    image?: string;
    signedInVia?: SignedInVia;
    ipAddress?: string;
  }): Promise<UserDocument> {
    const existingUser = await this.userModel.findOne({
      emailAddress: input.emailAddress,
    });
    if (existingUser) {
      return existingUser;
    }

    const salt = parseInt(this.configService.get('BCRYPT_SALT_ROUNDS'));
    const randomPassword = await bcrypt.hash(
      `${input.emailAddress}:${Date.now()}`,
      salt,
    );

    let imageUrl = '';
    let imageBlurHash = '';

    // Process image if provided
    if (input.image) {
      try {
        const imageFile = await getImageFile(this.httpService, input.image);
        await generateHashBlur(imageFile.buffer, 'user');

        // Upload to S3
        const uploadedFile = await this.s3Service.uploadFile(
          imageFile,
          'user',
          'profile-image',
        );

        imageUrl = uploadedFile.image;
        imageBlurHash = uploadedFile.imageBlurHash;
      } catch (error) {
        console.error('Failed to process image:', error);
        // Continue without image if processing fails
      }
    }

    // Generate unique username
    const username = await this.generateUniqueUsername(input.emailAddress);

    const response = new this.userModel({
      emailAddress: input.emailAddress,
      firstName: input.firstName ?? '',
      lastName: input.lastName ?? '',
      image: imageUrl,
      imageBlurHash,
      username,
      password: randomPassword,
      role: 'user',
      signedInVia: input.signedInVia ?? SignedInVia.DEFAULT,
      emailVerified: input.signedInVia === SignedInVia.GOOGLE,
      ipAddress: input.ipAddress ?? '',
      createdBy: null, // Will be set after save with self-reference
    });

    const saved = await response.save();

    // Set self as createdBy for all auth providers (GOOGLE, DEFAULT, etc.)
    await this.userModel.updateOne(
      { _id: saved._id },
      { $set: { createdBy: saved._id } },
    );

    const user = await this.getById(saved._id as any);
    return user!;
  }

  async createSelfRegisteredUser(input: {
    emailAddress: string;
    firstName: string;
    lastName: string;
    password: string;
    username: string;
    ipAddress?: string;
  }): Promise<UserDocument> {
    // For self-registration, we temporarily set signedInVia to GOOGLE to bypass validation,
    // then immediately update it to DEFAULT with self-reference
    const response = new this.userModel({
      emailAddress: input.emailAddress,
      firstName: input.firstName,
      lastName: input.lastName,
      username: input.username,
      password: input.password,
      role: 'user',
      signedInVia: SignedInVia.GOOGLE, // Temporarily set to GOOGLE to bypass createdBy validation
      emailVerified: false,
      ipAddress: input.ipAddress ?? '',
      image: '',
      imageBlurHash: '',
    });

    const saved = await response.save();

    // Now update to DEFAULT with self-reference as createdBy
    await this.userModel.updateOne(
      { _id: saved._id },
      {
        $set: {
          signedInVia: SignedInVia.DEFAULT,
          createdBy: saved._id,
        },
      },
    );

    const user = await this.getById(saved._id as any);
    return user!;
  }

  private async generateUniqueUsername(email?: string): Promise<string> {
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      const username = generateUniqueUsername(email, {
        maxLength: 20,
        addDigits: true,
        digitsLength: 3,
      });

      // Check if username already exists
      const existingUser = await this.userModel.findOne({ username });
      if (!existingUser) {
        return username;
      }

      attempts++;
    }

    // Fallback: use timestamp-based username with uniqueness check
    let fallbackAttempts = 0;
    const maxFallbackAttempts = 5;

    while (fallbackAttempts < maxFallbackAttempts) {
      const timestamp = Date.now().toString().slice(-6);
      const fallbackUsername = `user${timestamp}`;

      // Check if fallback username already exists
      const existingUser = await this.userModel.findOne({
        username: fallbackUsername,
      });
      if (!existingUser) {
        return fallbackUsername;
      }

      fallbackAttempts++;
      // Add a small delay to ensure different timestamps
      await new Promise((resolve) => setTimeout(resolve, 1));
    }

    // Final fallback with random suffix if timestamp-based fails
    let finalAttempts = 0;
    const maxFinalAttempts = 3;

    while (finalAttempts < maxFinalAttempts) {
      const randomSuffix = Math.random().toString(36).substring(2, 8);
      const finalUsername = `user${randomSuffix}`;

      // Check if final fallback username already exists
      const existingUser = await this.userModel.findOne({
        username: finalUsername,
      });
      if (!existingUser) {
        return finalUsername;
      }

      finalAttempts++;
    }

    // Absolute final fallback with timestamp and random suffix
    const timestamp = Date.now().toString().slice(-4);
    const randomSuffix = Math.random().toString(36).substring(2, 6);
    return `user${timestamp}${randomSuffix}`;
  }

  async getById(_id: string, select?: string[]) {
    const user = await this.userModel
      .findById(_id)
      .select(select || '')
      .exec();

    if (!user) {
      return null;
    }

    // Always convert to plain object for consistent return type
    const userObject = user.toObject();

    if (userObject.image) {
      userObject.image = buildImageUrl(userObject.image, this.configService);
    }

    return userObject;
  }

  getByEmail(emailAddress: string) {
    return this.userModel
      .findOne({ emailAddress })
      .select([
        'password',
        'emailAddress',
        'role',
        'username',
        'firstName',
        'lastName',
      ])
      .exec();
  }

  getByUsername(username: string) {
    return this.userModel.findOne({ username }).exec();
  }

  async delete(_id: string, userEmail: string, userId: string) {
    if (_id === userId) {
      throw new ValidationError('You cannot delete your own account');
    }

    const isSuperAdmin = await this.roleService.isSuperAdmin(userEmail);
    if (!isSuperAdmin) {
      throw new ForbiddenError(
        'You do not have permission to delete this user',
      );
    }

    const user = await this.getById(_id, ['image']);

    if (user?.image) {
      const imageUrl = user.image;
      const filename = imageUrl.split('/').pop();

      if (filename) {
        try {
          await this.s3Service.deleteFile('user', filename);
        } catch (error) {
          throw new FileOperationError(
            `Failed to delete image from S3: ${error.message}`,
          );
        }
      }
    }

    const { deletedCount } = await this.userModel.deleteOne({ _id });
    return Boolean(deletedCount);
  }

  async list(filters: FilterInput): Promise<UserConnection> {
    return paginateList(filters, this.userModel);
  }

  async update(input: UpdateUserInput, _id: string) {
    const currentUser = await this.getById(_id, ['image']);

    if (!currentUser) {
      throw new ResourceNotFoundError('User not found');
    }

    // Check if username is being updated and if it's unique
    if (input.username && input.username !== currentUser.username) {
      const existingUser = await this.userModel.findOne({
        username: input.username,
        _id: { $ne: _id },
      });
      if (existingUser) {
        throw new ValidationError('Username already exists');
      }
    }

    if (
      currentUser?.image &&
      (input.image === null || input.image !== currentUser.image)
    ) {
      const imageUrl = currentUser.image;
      const filename = imageUrl.split('/').pop();

      if (filename) {
        try {
          await this.s3Service.deleteFile('user', filename);
        } catch (error) {
          throw new FileOperationError(
            `Failed to delete old image from S3: ${error.message}`,
          );
        }
      }
    }

    // Filter out undefined values to prevent accidental overwrites
    const updateData = Object.entries(input).reduce(
      (acc, [key, value]) => {
        if (value !== undefined) {
          acc[key] = value;
        }
        return acc;
      },
      {} as Record<string, any>,
    );

    return this.userModel.findOneAndUpdate({ _id }, updateData, { new: true });
  }

  async countDocuments(withImage?: boolean) {
    return this.userModel.countDocuments({
      ...(withImage && { image: { $exists: true, $nin: [null, ''] } }),
    });
  }

  async updateUserInformation(
    userId: string,
    input: {
      firstName: string;
      lastName: string;
      emailAddress: string;
      username: string;
      image?: Express.Multer.File;
    },
  ): Promise<UserDocument> {
    const currentUser = await this.getById(userId, [
      'image',
      'emailAddress',
      'username',
    ]);

    if (!currentUser) {
      throw new ResourceNotFoundError('User not found');
    }

    // Check if email is being updated and if it's unique
    if (input.emailAddress !== currentUser.emailAddress) {
      const existingUser = await this.userModel.findOne({
        emailAddress: input.emailAddress,
        _id: { $ne: userId },
      });
      if (existingUser) {
        throw new ValidationError('Email address already exists');
      }
    }

    // Check if username is being updated and if it's unique
    if (input.username !== currentUser.username) {
      const existingUser = await this.userModel.findOne({
        username: input.username,
        _id: { $ne: userId },
      });
      if (existingUser) {
        throw new ValidationError('Username already exists');
      }
    }

    let imageUrl = currentUser.image;
    let imageBlurHash = '';

    // Handle image upload if provided
    if (input.image) {
      try {
        // Delete old image if exists
        if (currentUser.image) {
          const filename = currentUser.image.split('/').pop();
          if (filename) {
            await this.s3Service.deleteFile('user', filename);
          }
        }

        // Upload new image
        const uploadedFile = await this.s3Service.uploadFile(
          input.image,
          'user',
          'profile-image',
        );
        imageUrl = uploadedFile.image;
        imageBlurHash = uploadedFile.imageBlurHash;
      } catch (error) {
        throw new FileOperationError(
          `Failed to upload image: ${error.message}`,
        );
      }
    }

    // Update user information
    const updateData = {
      firstName: input.firstName,
      lastName: input.lastName,
      emailAddress: input.emailAddress,
      username: input.username,
      ...(input.image && { image: imageUrl, imageBlurHash }),
    };

    const updatedUser = await this.userModel.findOneAndUpdate(
      { _id: userId },
      updateData,
      { new: true },
    );

    if (!updatedUser) {
      throw new ResourceNotFoundError('User not found');
    }

    // Convert to plain object and build image URL with CloudFront
    const userObject = updatedUser.toObject();

    if (userObject.image) {
      userObject.image = buildImageUrl(userObject.image, this.configService);
    }

    return userObject;
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<boolean> {
    const user = await this.userModel.findById(userId).select('password');

    if (!user) {
      throw new ResourceNotFoundError('User not found');
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isCurrentPasswordValid) {
      throw new ValidationError('Current password is incorrect');
    }

    // Hash new password
    const salt = parseInt(this.configService.get('BCRYPT_SALT_ROUNDS'));
    const hashedNewPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    await this.userModel.updateOne(
      { _id: userId },
      { $set: { password: hashedNewPassword } },
    );

    return true;
  }
}
