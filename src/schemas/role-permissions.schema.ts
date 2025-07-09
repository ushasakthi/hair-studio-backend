import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserRoleDocument } from './user-role.schema';
import { PermissionDocument } from './permission.schema';

export type RolePermissionsDocument = RolePermissions & Document;

@Schema({ timestamps: true })
export class RolePermissions {
  @Prop({ type: String, ref: 'Permission', required: true })
  permId: PermissionDocument['_id'];

  @Prop({ type: String, ref: 'UserRole', required: true })
  roleId: UserRoleDocument['_id'];
}

export const RolePermissionsSchema =
  SchemaFactory.createForClass(RolePermissions);

RolePermissionsSchema.set('collection', 'rolepermission');
