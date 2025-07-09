import { Module } from '@nestjs/common';
import { InvoiceController } from './invoice/invoice.controller';
import { InvoiceService } from './invoice/invoice.service';
import { PaymentController } from './payment/payment.controller';
import { PaymentService } from './payment/payment.service';
import { DropdownConverterService } from 'src/shared/dropdown-converter.service';
import { EmailService } from 'src/shared/email-sender.service';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import { EmailTemplateService } from 'src/templates/emails.template';
import { Invoice, InvoiceSchema } from 'src/schemas/invoice.schema';
import {
  InvoiceItems,
  InvoiceItemsSchema,
} from 'src/schemas/invoice-items.schema';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Invoice.name, schema: InvoiceSchema },
      { name: InvoiceItems.name, schema: InvoiceItemsSchema },
    ]),
  ],
  controllers: [InvoiceController, PaymentController],
  providers: [
    InvoiceService,
    PaymentService,
    UniqueCodeGenerator,
    DropdownConverterService,
    EmailTemplateService,
    EmailService,
  ],

  exports: [InvoiceService],
})
export class CollectionModule {}
