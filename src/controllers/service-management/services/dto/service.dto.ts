import { IsString, IsEnum, IsNotEmpty, IsNumber } from 'class-validator';
import { ServiceStatus } from 'src/config/enums/service.enum';

export class ServiceDto {
  @IsString()
  @IsNotEmpty()
  serviceName: string;

  @IsNumber()
  @IsNotEmpty()
  servicePrice: number;
}
