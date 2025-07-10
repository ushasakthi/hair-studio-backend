import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserDocument } from './user.schema';
import { ServiceDocument } from './service.schema';
import { BookingDocument } from './booking.schema';
import { SlotsDocument } from './slots.schema';
import { InvoiceDocument } from './invoice.schema';
import { PaymentDocument } from './payment.schema';
import { InvoiceItemsDocument } from './invoice-items.schema';

export type PaymentInvoicesDocument = PaymentInvoices & Document;

@Schema({ timestamps: true })
export class PaymentInvoices {
  @Prop({ required: true })
  index: number;

  @Prop({ type: String, ref: 'Payment', required: true })
  paymentId: PaymentDocument['_id'];

  @Prop({ type: String, ref: 'Invoice', required: true })
  invoiceId: InvoiceDocument['_id'];

  @Prop({ type: String, ref: 'InvoiceItems', required: true })
  invoiceItemId: InvoiceItemsDocument['_id'];

  @Prop({ type: String, ref: 'Booking', required: true })
  bookingId: BookingDocument['_id'];

  @Prop({ type: String, ref: 'User', required: true })
  customerId: UserDocument['_id'];

  @Prop({ type: String, ref: 'Service', required: true })
  serviceId: ServiceDocument['_id'];

  @Prop({ type: String, ref: 'Slots', required: true })
  slotId: SlotsDocument['_id'];

  @Prop()
  paymentDate: string;

  @Prop({ required: true })
  invoiceDue: number;

  @Prop({ required: true })
  paidAmount: number;
}

export const PaymentInvoicesSchema =
  SchemaFactory.createForClass(PaymentInvoices);
