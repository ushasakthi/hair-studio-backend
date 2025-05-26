import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SlotsDocument = Slots & Document;

@Schema({ timestamps: true })
export class Slots {
  @Prop({ required: true })
  slotFrom: string;

  @Prop({ required: true })
  slotTo: string;
}

export const SlotsSchema = SchemaFactory.createForClass(Slots);
