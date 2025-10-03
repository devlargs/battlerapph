import { Body, Controller, Post } from '@nestjs/common';
import { CreateContactInput } from '../../modules/contact/contact.input';
import { ContactService } from '../../modules/contact/contact.service';

@Controller('api/contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post()
  async createContact(
    @Body() input: CreateContactInput,
  ): Promise<{ success: boolean }> {
    await this.contactService.create(input);
    return { success: true };
  }
}
