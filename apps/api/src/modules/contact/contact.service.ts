import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';
import { ResourceNotFoundError } from 'src/types/errors';
import { paginateWithFilters } from 'src/utils/paginateWithFilters';
import { RoleService } from '../common/role/role.service';
import { ContactFilterInput, CreateContactInput } from './contact.input';
import { Contact, ContactDocument } from './contact.model';
import { ContactConnection } from './contact.types';

@Injectable()
export class ContactService {
  constructor(
    @InjectModel(Contact.name) private contactModel: Model<ContactDocument>,
    private roleService: RoleService,
  ) {}

  async create(input: CreateContactInput): Promise<ContactDocument> {
    const contact = new this.contactModel(input);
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
