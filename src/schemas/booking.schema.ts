import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserDocument } from './user.schema';
import { ServiceDocument } from './service.schema';
import { BookingStatus } from 'src/config/enums/booking.enum';
import { BookingSlotsDocument } from './booking-slots.schema';

export type BookingDocument = Booking & Document;

@Schema({ timestamps: true })
export class Booking {
  @Prop({ type: String, ref: 'Service', required: true })
  serviceId: ServiceDocument['_id'];

  @Prop({ type: String, ref: 'User', required: true })
  customerId: UserDocument['_id'];

  @Prop({ type: String, ref: 'User', required: true })
  staffId: UserDocument['_id'];

  @Prop({ type: String, ref: 'BookingSlots', required: true })
  slotId: BookingSlotsDocument['_id'];

  @Prop({ required: true })
  bookingPrice: number;

  @Prop({ enum: BookingStatus })
  status: BookingStatus;

  @Prop({ type: String, ref: 'User' })
  createdBy: UserDocument['_id'];

  @Prop()
  createdDate: string;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);
