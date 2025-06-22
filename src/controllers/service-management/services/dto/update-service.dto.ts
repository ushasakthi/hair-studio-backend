import { IsString, IsNotEmpty, IsNumber } from 'class-validator';

export class UpdateServiceDto {
  @IsString()
  @IsNotEmpty()
  serviceName: string;

  @IsNumber()
  @IsNotEmpty()
  servicePrice: number;
}
