import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserDocument } from './user.schema';
import { BookingDocument } from './booking.schema';
import { InvoiceStatus } from 'src/config/enums/invoice.enum';
import { PaymentDocument } from './payment.schema';

export type InvoiceDocument = Invoice & Document;

@Schema({ timestamps: true })
export class Invoice {
  @Prop({ required: true })
  invCode: string;

  @Prop({ type: String, ref: 'User', required: true })
  customerId: UserDocument['_id'];

  @Prop({ type: String, ref: 'Booking', required: true })
  bookingId: BookingDocument['_id'];

  @Prop()
  invDate: string;

  @Prop({ required: true })
  totalPrice: number;

  @Prop()
  discount: number;

  @Prop()
  grandTotal: number;

  @Prop()
  paidAmount: number;

  @Prop({ enum: InvoiceStatus })
  status: InvoiceStatus;

  @Prop({ type: String, ref: 'User' })
  createdBy: UserDocument['_id'];

  @Prop({ type: String, ref: 'Payment', required: true })
  paymentId: PaymentDocument['_id'];
}

export const InvoiceSchema = SchemaFactory.createForClass(Invoice);
