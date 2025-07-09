import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserDocument } from './user.schema';
import { ServiceDocument } from './service.schema';
import { SlotStatus } from 'src/config/enums/booking.enum';
import { BookingDocument } from './booking.schema';
import { ServiceUsersDocument } from './service-users.schema';
import { SlotsDocument } from './slots.schema';

export type BookingSlotsDocument = BookingSlots & Document;

@Schema({ timestamps: true })
export class BookingSlots {
  @Prop({ type: String, ref: 'User', required: true })
  staffId: UserDocument['_id'];

  @Prop({ type: String, ref: 'Service', required: true })
  serviceId: ServiceDocument['_id'];

  @Prop({ type: String, ref: 'Booking', required: true })
  bookingId: BookingDocument['_id'];

  @Prop({ type: String, ref: 'ServiceUsers', required: true })
  serviceUserId: ServiceUsersDocument['_id'];

  @Prop({ type: String, ref: 'Slots', required: true })
  slotId: SlotsDocument['_id'];

  @Prop({ type: String, ref: 'User', required: true })
  customerId: UserDocument['_id'];

  @Prop()
  bookingDate: string;

  @Prop({ required: true })
  slotFrom: string;

  @Prop({ required: true })
  slotTo: string;

  @Prop({ required: true })
  servicePrice: number;

  @Prop({ enum: SlotStatus })
  status: SlotStatus;
}

export const BookingSlotsSchema = SchemaFactory.createForClass(BookingSlots);
