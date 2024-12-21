import { Expose } from 'class-transformer';
import { IsString, IsNotEmpty, IsNumber } from 'class-validator';
import { ServiceStatus } from 'src/config/enums/service.enum';
import { UserDocument } from 'src/schemas/user.schema';

export class GetServiceDto {
  @Expose()
  _id: string;

  @Expose()
  serviceCode: string;

  @Expose()
  serviceName: string;

  @Expose()
  servicePrice: number;

  @Expose()
  status: ServiceStatus;

  @Expose()
  createdBy: UserDocument['_id'];

  @Expose()
  createdDate: string;
}
