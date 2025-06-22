import { IsString, IsNotEmpty, IsArray } from 'class-validator';

export class CreateServiceUserDto {
  @IsString()
  @IsNotEmpty()
  staffId: string;

  @IsArray()
  @IsNotEmpty()
  serviceId: string[];
}
