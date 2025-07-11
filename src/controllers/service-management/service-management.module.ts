import { Module } from '@nestjs/common';
import { ServicesController } from './services/services.controller';
import { ServicesService } from './services/services.service';
import { Service, ServiceSchema } from 'src/schemas/service.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { ServiceUsersController } from './service-users/service-users.controller';
import { ServiceUsersService } from './service-users/service-users.service';
import {
  ServiceUsers,
  ServiceUsersSchema,
} from 'src/schemas/service-users.schema';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import { DropdownConverterService } from 'src/shared/dropdown-converter.service';
import { UserManagementModule } from '../user-management/user-management.module';
import { User, UserSchema } from 'src/schemas/user.schema';
import { UserService } from '../user-management/user/user.service';
import { EmailService } from 'src/shared/email-sender.service';
import { EmailTemplateService } from 'src/templates/emails.template';
import { UserRole, UserRoleSchema } from 'src/schemas/user-role.schema';
import { PaginationService } from 'src/shared/table-pagination.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Service.name, schema: ServiceSchema },
      { name: ServiceUsers.name, schema: ServiceUsersSchema },
      { name: User.name, schema: UserSchema },
      { name: UserRole.name, schema: UserRoleSchema },
    ]),
  ],
  controllers: [ServicesController, ServiceUsersController],
  providers: [
    UserService,
    ServicesService,
    ServiceUsersService,
    UniqueCodeGenerator,
    DropdownConverterService,
    EmailTemplateService,
    EmailService,
    PaginationService,
  ],
  exports: [ServicesService],
})
export class ServiceManagementModule {}
