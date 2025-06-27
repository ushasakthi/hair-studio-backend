import { Expose } from 'class-transformer';

export class RoleDto {
  @Expose()
  _id: string;

  @Expose()
  roleName: string;
}
