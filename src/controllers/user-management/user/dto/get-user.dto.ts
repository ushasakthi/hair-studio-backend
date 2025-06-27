import { Gender, UserType, Verification } from 'src/config/enums/user.enum';
import { Expose, Type } from 'class-transformer';
import { UserRoleDocument } from 'src/schemas/user-role.schema';
import { RoleDto } from './role-dto';

export class GetUserDto {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  email: string;

  @Expose()
  mobile: string;

  @Expose()
  userType: UserType;

  @Expose()
  @Type(() => RoleDto)
  roleId: RoleDto;

  @Expose()
  userCode: string;

  @Expose()
  dob: string;

  @Expose()
  addessLine1: string;

  @Expose()
  addressLine2: string;

  @Expose()
  city: string;

  @Expose()
  verificationType: Verification;

  @Expose()
  verificationNumber: string;

  @Expose()
  gender: Gender;

  @Expose()
  status: boolean;

  @Expose()
  createdAt: any;
}
