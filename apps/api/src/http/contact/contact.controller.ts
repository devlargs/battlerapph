import { Body, Controller, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ClientIp } from '../../modules/common/ip';
import { CreateContactInput } from '../../modules/contact/contact.input';
import { ContactService } from '../../modules/contact/contact.service';

@Throttle({ default: { ttl: 60000, limit: 5 } })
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
