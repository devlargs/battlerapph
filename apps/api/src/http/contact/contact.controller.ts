import { Body, Controller, Post } from '@nestjs/common';
import { ClientIp } from '../../modules/common/ip';
import { CreateContactInput } from '../../modules/contact/contact.input';
import { ContactService } from '../../modules/contact/contact.service';

@Controller('api/contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post()
  async createContact(
    @Body() input: CreateContactInput,
    @ClientIp() clientIp: string,
  ): Promise<{ success: boolean }> {
    await this.contactService.create(input, clientIp);
    return { success: true };
  }
}
