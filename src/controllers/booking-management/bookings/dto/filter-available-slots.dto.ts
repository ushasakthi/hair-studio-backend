import { Optional } from '@nestjs/common';
import { IsNotEmpty, IsString } from 'class-validator';

export class FilterAvailableSlotsDto {
  @IsString()
  @IsNotEmpty()
  staffId: string;

  @IsString()
  @IsNotEmpty()
  selectedDate: string;
}
