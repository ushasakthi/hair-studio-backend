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

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Service.name, schema: ServiceSchema },
      { name: ServiceUsers.name, schema: ServiceUsersSchema },
    ]),
  ],
  controllers: [ServicesController, ServiceUsersController],
  providers: [
    ServicesService,
    ServiceUsersService,
    UniqueCodeGenerator,
    DropdownConverterService,
  ],
  exports: [ServicesService],
})
export class ServiceManagementModule {}
