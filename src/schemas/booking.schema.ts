import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserDocument } from './user.schema';
import { BookingStatus } from 'src/config/enums/booking.enum';
import { InvoiceDocument } from './invoice.schema';
import { PaymentDocument } from './payment.schema';

export type BookingDocument = Booking & Document;

@Schema({ timestamps: true })
export class Booking {
  @Prop({ required: true })
  bookingCode: string;

  @Prop({ type: String, ref: 'User', required: true })
  customerId: UserDocument['_id'];

  @Prop()
  bookingDate: string;

  @Prop({ required: true })
  totalPrice: number;

  @Prop({ enum: BookingStatus })
  status: BookingStatus;

  @Prop({ type: String, ref: 'User' })
  createdBy: UserDocument['_id'];

  @Prop({ type: String, ref: 'Booking' })
  prevBookingId: BookingDocument['_id'];

  @Prop({ type: String, ref: 'Booking' })
  rescheduleBookingId: BookingDocument['_id'];

  @Prop({ type: String, ref: 'Invoice' })
  invoiceId: InvoiceDocument['_id'];

  @Prop({ type: String, ref: 'Payment', required: true })
  paymentId: PaymentDocument['_id'];
}

export const BookingSchema = SchemaFactory.createForClass(Booking);
