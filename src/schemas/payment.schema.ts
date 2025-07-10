import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserDocument } from './user.schema';
import { BookingDocument } from './booking.schema';
import { InvoiceStatus } from 'src/config/enums/invoice.enum';
import { PaymentMethod, PaymentStatus } from 'src/config/enums/payment.enum';

export type PaymentDocument = Payment & Document;

@Schema({ timestamps: true })
export class Payment {
  @Prop({ required: true })
  txnCode: string;

  @Prop({ type: String, ref: 'User', required: true })
  customerId: UserDocument['_id'];

  @Prop({ type: String, ref: 'Booking', required: true })
  bookingId: BookingDocument['_id'];

  @Prop()
  paymentDate: string;

  @Prop({ required: true })
  receivedAmount: number;

  @Prop({ enum: PaymentMethod })
  method: PaymentMethod;

  @Prop()
  extref: string;

  @Prop({ enum: PaymentStatus })
  status: PaymentStatus;

  @Prop({ type: String, ref: 'User' })
  createdBy: UserDocument['_id'];
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
