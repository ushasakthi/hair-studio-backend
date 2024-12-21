import { IsString, IsNotEmpty, IsNumber } from 'class-validator';

export class UpdateServiceDto {
  @IsString()
  @IsNotEmpty()
  _id: string;

  @IsString()
  @IsNotEmpty()
  serviceName: string;

  @IsNumber()
  @IsNotEmpty()
  servicePrice: number;
}
