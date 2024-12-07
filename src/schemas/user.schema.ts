import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserType, Verification } from 'src/config/enums/user.enum';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  firstname: string;

  @Prop({ required: true })
  lastname: string;

  @Prop({ required: true })
  email: string;

  @Prop()
  password: string;

  @Prop()
  mobile: string;

  @Prop({ enum: UserType, required: true })
  userType: UserType;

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
  employeeId: number;

  @Prop()
  resetOtp: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
