import {
  IsString,
  IsEmail,
  IsOptional,
  IsEnum,
  IsNotEmpty,
} from 'class-validator';
import { Gender, UserType, Verification } from 'src/config/enums/user.enum';
import { Expose } from 'class-transformer';

export class GetUserDto {
  @Expose()
  _id: string;

  @Expose()
  name: string;

  @Expose()
  email: string;

  @Expose()
  mobile: string;

  @Expose()
  userType: UserType;

  @Expose()
  userCode: string;

  @Expose()
  dob: string;

  @Expose()
  addessLine1: string;

  @Expose()
  addressLine2: string;

  @Expose()
  city: string;

  @Expose()
  verificationType: Verification;

  @Expose()
  verificationNumber: string;

  @Expose()
  gender: Gender;

  @Expose()
  status: boolean;
}
