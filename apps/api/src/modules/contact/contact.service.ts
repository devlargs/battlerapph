import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';
import { ResourceNotFoundError } from 'src/types/errors';
import { paginateWithFilters } from 'src/utils/paginateWithFilters';
import { RecaptchaService } from '../common/recaptcha/recaptcha.service';
import { RoleService } from '../common/role/role.service';
import { ContactFilterInput, CreateContactInput } from './contact.input';
import { Contact, ContactDocument } from './contact.model';
import { ContactConnection } from './contact.types';

@Injectable()
export class ContactService {
  constructor(
    @InjectModel(Contact.name) private contactModel: Model<ContactDocument>,
    private roleService: RoleService,
    private recaptchaService: RecaptchaService,
  ) {}

  async create(
    input: CreateContactInput,
    ipAddress?: string,
  ): Promise<ContactDocument> {
    // Verify captcha token first
    const isCaptchaValid = await this.recaptchaService.verifyToken(
      input.captchaToken,
    );
    if (!isCaptchaValid) {
      throw new BadRequestException('Invalid captcha token');
    }

    // Remove captchaToken from input before saving
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { captchaToken, ...contactData } = input;

    const contact = new this.contactModel({
      ...contactData,
      ipAddress,
    });
    return contact.save();
  }

  getById(
    _id: MongooseSchema.Types.ObjectId,
    select?: string[],
  ): Promise<ContactDocument | null> {
    return this.contactModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  async list(filters: ContactFilterInput): Promise<ContactConnection> {
    // Only filter by archived if explicitly provided
    const customQuery =
      filters?.archived !== undefined ? { archived: filters.archived } : {};

    return paginateWithFilters(this.contactModel, {
      ...filters,
      customQuery,
    });
  }

  async archive(
    _id: MongooseSchema.Types.ObjectId,
    userEmail: string,
  ): Promise<ContactDocument | null> {
    const contact = await this.getById(_id);

    if (!contact) {
      throw new ResourceNotFoundError('Contact not found');
    }

    const isSuperAdmin = await this.roleService.isSuperAdmin(userEmail);
    if (!isSuperAdmin) {
      throw new Error('You do not have permission to archive this contact');
    }

    return this.contactModel.findOneAndUpdate(
      { _id },
      { archived: true },
      { new: true },
    );
  }

  async delete(
    _id: MongooseSchema.Types.ObjectId,
    userEmail: string,
  ): Promise<boolean> {
    const contact = await this.getById(_id);

    if (!contact) {
      throw new ResourceNotFoundError('Contact not found');
    }

    const isSuperAdmin = await this.roleService.isSuperAdmin(userEmail);
    if (!isSuperAdmin) {
      throw new Error('You do not have permission to delete this contact');
    }

    const { deletedCount } = await this.contactModel.deleteOne({ _id });
    return Boolean(deletedCount);
  }
}
