import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserDocument } from './user.schema';
import { ServiceStatus } from 'src/config/enums/service.enum';

export type ServiceDocument = Service & Document;

@Schema({ timestamps: true })
export class Service {
  @Prop({ required: true })
  serviceCode: string;

  @Prop({ required: true })
  serviceName: string;

  @Prop({ required: true })
  servicePrice: number;

  @Prop({ enum: ServiceStatus })
  status: ServiceStatus;

  @Prop({ type: String, ref: 'User' })
  createdBy: UserDocument['_id'];

  @Prop()
  createdDate: string;
}

export const ServiceSchema = SchemaFactory.createForClass(Service);
