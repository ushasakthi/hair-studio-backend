import { Module } from '@nestjs/common';
import { UserController } from './user/user.controller';
import { UserService } from './user/user.service';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from 'src/schemas/user.schema';
import { UserRole, UserRoleSchema } from 'src/schemas/user-role.schema';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import { DropdownConverterService } from 'src/shared/dropdown-converter.service';
import { EmailTemplateService } from 'src/templates/emails.template';
import { EmailService } from 'src/shared/email-sender.service';
import { PermissionController } from './permission/permission.controller';
import { PermissionService } from './permission/permission.service';
import { Permission, PermissionSchema } from 'src/schemas/permission.schema';
import {
  RolePermissions,
  RolePermissionsSchema,
} from 'src/schemas/role-permissions.schema';
import { PaginationService } from 'src/shared/table-pagination.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: UserRole.name, schema: UserRoleSchema },
      { name: Permission.name, schema: PermissionSchema },
      { name: RolePermissions.name, schema: RolePermissionsSchema },
    ]),
  ],

  controllers: [UserController, PermissionController],
  providers: [
    UserService,
    UniqueCodeGenerator,
    DropdownConverterService,
    EmailTemplateService,
    EmailService,
    PermissionService,
    PaginationService,
  ],
  exports: [UserService],
})
export class UserManagementModule {}
