import { Expose } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { UserType, Verification, Gender } from 'src/config/enums/user.enum';

export class ActivatedUserDto {
  @Expose()
  name: string;

  @Expose()
  email: string;

  @Expose()
  mobile: string;

  @Expose()
  userType: UserType;

  @Expose()
  userCode: string;

  @Expose()
  status: boolean;

  @Expose()
  permissions: any[];
}
