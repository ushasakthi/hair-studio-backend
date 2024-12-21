import {
  IsString,
  IsEmail,
  IsOptional,
  IsEnum,
  IsNotEmpty,
} from 'class-validator';
import { Gender, UserType, Verification } from 'src/config/enums/user.enum';

export class UpdateUserDto {
  @IsString()
  @IsNotEmpty()
  _id: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  mobile: string;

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
