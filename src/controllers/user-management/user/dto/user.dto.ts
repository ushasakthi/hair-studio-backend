import {
  IsString,
  IsEmail,
  IsOptional,
  IsEnum,
  IsNotEmpty,
} from 'class-validator';
import { Gender, UserType, Verification } from 'src/config/enums/user.enum';

export class UserDto {
  @IsString()
  @IsNotEmpty()
  firstname: string;

  @IsString()
  @IsNotEmpty()
  lastname: string;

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

  @IsOptional()
  status: boolean;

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
