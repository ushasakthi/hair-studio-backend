import {
  IsString,
  IsEmail,
  IsOptional,
  IsEnum,
  IsNotEmpty,
} from 'class-validator';
import { Gender, UserType, Verification } from 'src/config/enums/user.enum';

export class GetUserDto {
  @IsNotEmpty()
  _id: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsOptional()
  @IsString()
  mobile: string;

  @IsNotEmpty()
  @IsEnum(UserType)
  userType: UserType;

  @IsNotEmpty()
  userCode: string;

  @IsOptional()
  dob: string;

  @IsOptional()
  addessLine1: string;

  @IsOptional()
  addressLine2: string;

  @IsOptional()
  city: string;

  @IsOptional()
  @IsEnum(Verification)
  verificationType: Verification;

  @IsNotEmpty()
  verificationNumber: string;

  @IsOptional()
  @IsEnum(Gender)
  gender: Gender;
}
