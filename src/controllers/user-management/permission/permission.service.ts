import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Permission, PermissionDocument } from 'src/schemas/permission.schema';
import {
  RolePermissions,
  RolePermissionsDocument,
} from 'src/schemas/role-permissions.schema';
import { UserRole, UserRoleDocument } from 'src/schemas/user-role.schema';

@Injectable()
export class PermissionService {
  constructor(
    @InjectModel(Permission.name)
    private readonly permissionModel: Model<PermissionDocument>,

    @InjectModel(RolePermissions.name)
    private readonly rolePermissionsModel: Model<RolePermissionsDocument>,

    @InjectModel(UserRole.name)
    private readonly userRoleModel: Model<UserRoleDocument>,
  ) {}

  //!--> Get permission..............................|
  async getPermissions() {
    return await this.permissionModel.find().sort({ permNo: 1 });
  }

  //!--> Get selected permission asigned to role..............................................|
  async getSelectedRolePermissions(id: string) {
    const data = await this.userRoleModel.findById(id);

    const rolePermissions = await this.rolePermissionsModel.find({
      roleId: id,
    });
    return {
      data,
      permission: rolePermissions.map((perm: any) => perm.permId),
    };
  }

  //!--> Update permissions...................................................................|
  async updatePermissions(
    roleId: string,
    permissions: any,
  ): Promise<RolePermissionsDocument[]> {
    // Remove all existing permissions for the role
    await this.rolePermissionsModel.deleteMany({ roleId });
    // Create new permissions for the role
    const createdPermissions = await Promise.all(
      permissions.map(async (permId: string) => {
        const created = await this.rolePermissionsModel.create({
          permId,
          roleId,
        });
        if (!created) {
          throw new BadRequestException('Cannot update permissions');
        }
        return created;
      }),
    );

    const rolePermissions = await this.rolePermissionsModel.find({
      roleId: roleId,
    });

    return rolePermissions.map((perm: any) => perm.permId);
  }
}
