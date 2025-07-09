import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateInvoiceDto {
  @IsString()
  @IsNotEmpty()
  customerId: string;

  @IsString()
  @IsNotEmpty()
  bookingId: string;

  @IsNotEmpty()
  itemList: ItemRow[];
}

class ItemRow {
  @IsString()
  @IsNotEmpty()
  serviceId: string;

  @IsString()
  @IsNotEmpty()
  slotId: string;

  @IsNotEmpty()
  price: number;

  @IsOptional()
  discount: number;
}
