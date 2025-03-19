import { IsString, IsEnum, IsNotEmpty, IsNumber } from 'class-validator';

export class CreateServiceUserDto {
  @IsString()
  @IsNotEmpty()
  staffId: string;

  @IsString()
  @IsNotEmpty()
  serviceId: string;
}
