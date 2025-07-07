import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { UserType, Verification, Gender } from 'src/config/enums/user.enum';

export class RegisterDto {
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

  @IsOptional()
  addessLine1: string;

  @IsOptional()
  city: string;

  @IsNotEmpty()
  @IsEnum(Verification)
  verificationType: Verification;

  @IsNotEmpty()
  verificationNumber: string;

  @IsOptional()
  @IsEnum(Gender)
  gender: Gender;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  confirmPassword: string;
}
