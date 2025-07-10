import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard/dashboard.controller';
import { DashboardService } from './dashboard/dashboard.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Booking, BookingSchema } from 'src/schemas/booking.schema';
import { Invoice, InvoiceSchema } from 'src/schemas/invoice.schema';
import { Payment, PaymentSchema } from 'src/schemas/payment.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { Service, ServiceSchema } from 'src/schemas/service.schema';
import {
  InvoiceItems,
  InvoiceItemsSchema,
} from 'src/schemas/invoice-items.schema';
import {
  BookingSlots,
  BookingSlotsSchema,
} from 'src/schemas/booking-slots.schema';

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
    ]),
  ],

  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
