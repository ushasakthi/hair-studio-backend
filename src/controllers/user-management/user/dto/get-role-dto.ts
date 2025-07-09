import { Expose, Transform } from 'class-transformer';

export class GetRoleDto {
  @Expose()
  @Transform(({ obj }) => obj._id?.toString())
  id: string;

  @Expose()
  roleName: string;
}
