import { Optional } from '@nestjs/common';
import { IsNotEmpty, IsString } from 'class-validator';

export class RescheduleBookingDto {
  @IsString()
  @IsNotEmpty()
  customerId: string;

  @IsString()
  @Optional()
  staffId: string;

  @IsString()
  @IsNotEmpty()
  serviceId: string;

  @IsString()
  @IsNotEmpty()
  bookingDate: string;

  @IsString()
  @IsNotEmpty()
  slotId: string;

  @IsString()
  @IsNotEmpty()
  prevBookingId: string;
}
