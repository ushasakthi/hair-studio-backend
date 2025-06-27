import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserType, Verification } from 'src/config/enums/user.enum';
import { UserRoleDocument } from './user-role.schema';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  email: string;

  @Prop()
  password: string;

  @Prop()
  mobile: string;

  @Prop({ enum: UserType, required: true })
  userType: UserType;

  @Prop({ type: String, ref: 'UserRole' })
  roleId: UserRoleDocument['_id'];

  @Prop()
  status: boolean;

  @Prop()
  dob: string;

  @Prop()
  addessLine1: string;

  @Prop()
  addressLine2: string;

  @Prop()
  city: string;

  @Prop({ enum: Verification })
  verificationType: Verification;

  @Prop()
  verificationNumber: string;

  @Prop()
  gender: string;

  @Prop()
  userCode: string;

  @Prop()
  resetOtp: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
