import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommonModule } from '../common/common.module';
import { Contact, ContactSchema } from './contact.model';
import { ContactResolver } from './contact.resolver';
import { ContactService } from './contact.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Contact.name, schema: ContactSchema }]),
    CommonModule,
  ],
  providers: [ContactService, ContactResolver],
  exports: [ContactService],
})
export class ContactModule {}
