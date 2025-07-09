import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserDocument } from './user.schema';
import { ServiceDocument } from './service.schema';
import { BookingDocument } from './booking.schema';
import { SlotsDocument } from './slots.schema';
import { InvoiceDocument } from './invoice.schema';

export type InvoiceItemsDocument = InvoiceItems & Document;

@Schema({ timestamps: true })
export class InvoiceItems {
  @Prop({ required: true })
  index: number;

  @Prop({ type: String, ref: 'Invoice', required: true })
  invoiceId: InvoiceDocument['_id'];

  @Prop({ type: String, ref: 'Booking', required: true })
  bookingId: BookingDocument['_id'];

  @Prop({ type: String, ref: 'User', required: true })
  customerId: UserDocument['_id'];

  @Prop({ type: String, ref: 'Service', required: true })
  serviceId: ServiceDocument['_id'];

  @Prop({ type: String, ref: 'Slots', required: true })
  slotId: SlotsDocument['_id'];

  @Prop()
  invDate: string;

  @Prop({ required: true })
  price: number;

  @Prop({ required: true })
  discount: number;

  @Prop({ required: true })
  finalPrice: number;
}

export const InvoiceItemsSchema = SchemaFactory.createForClass(InvoiceItems);
