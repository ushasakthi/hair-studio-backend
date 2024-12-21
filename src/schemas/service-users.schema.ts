import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserDocument } from './user.schema';
import { ServiceUserStatus } from 'src/config/enums/service.enum';
import { ServiceDocument } from './service.schema';

export type ServiceUsersDocument = ServiceUsers & Document;

@Schema({ timestamps: true })
export class ServiceUsers {
  @Prop({ type: String, ref: 'User', required: true })
  staffId: UserDocument['_id'];

  @Prop({ type: String, ref: 'Service', required: true })
  serviceId: ServiceDocument['_id'];

  @Prop({ enum: ServiceUserStatus })
  status: ServiceUserStatus;

  @Prop({ type: String, ref: 'User' })
  createdBy: UserDocument['_id'];

  @Prop()
  createdDate: string;
}

export const ServiceUsersSchema = SchemaFactory.createForClass(ServiceUsers);
