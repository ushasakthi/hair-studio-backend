import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserDocument } from './user.schema';
import { BookingDocument } from './booking.schema';

export type BookingLogDocument = BookingLog & Document;

@Schema({ timestamps: true })
export class BookingLog {
  @Prop({ type: String, ref: 'Booking', required: true })
  bookingId: BookingDocument['_id'];

  @Prop({ required: true })
  fromStatus: string;

  @Prop({ required: true })
  toStatus: string;

  @Prop({ required: true })
  remarks: string;

  @Prop({ type: String, ref: 'User' })
  createdBy: UserDocument['_id'];
}

export const BookingLogSchema = SchemaFactory.createForClass(BookingLog);
