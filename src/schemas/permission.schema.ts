import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PermissionDocument = Permission & Document;

@Schema({ timestamps: true })
export class Permission {
  @Prop({ required: true })
  permNo: string;

  @Prop({ required: true })
  permName: string;
}

export const PermissionSchema = SchemaFactory.createForClass(Permission);
