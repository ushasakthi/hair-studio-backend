import { Module } from '@nestjs/common';
import { ReportsController } from './reports/reports.controller';
import { ReportsService } from './reports/reports.service';
import { MongooseModule } from '@nestjs/mongoose';
import {
  BookingSlots,
  BookingSlotsSchema,
} from 'src/schemas/booking-slots.schema';
import { Booking, BookingSchema } from 'src/schemas/booking.schema';
import {
  InvoiceItems,
  InvoiceItemsSchema,
} from 'src/schemas/invoice-items.schema';
import { Invoice, InvoiceSchema } from 'src/schemas/invoice.schema';
import { Payment, PaymentSchema } from 'src/schemas/payment.schema';
import { Service, ServiceSchema } from 'src/schemas/service.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import {
  PaymentInvoices,
  PaymentInvoicesSchema,
} from 'src/schemas/payment-invoices.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Invoice.name, schema: InvoiceSchema },
      { name: Payment.name, schema: PaymentSchema },
      { name: Booking.name, schema: BookingSchema },
      { name: Service.name, schema: ServiceSchema },
      { name: InvoiceItems.name, schema: InvoiceItemsSchema },
      { name: BookingSlots.name, schema: BookingSlotsSchema },
      { name: PaymentInvoices.name, schema: PaymentInvoicesSchema },
    ]),
  ],

  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
