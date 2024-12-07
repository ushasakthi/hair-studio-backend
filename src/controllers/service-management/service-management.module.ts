import { Module } from '@nestjs/common';
import { ServicesController } from './services/services.controller';
import { ServicesService } from './services/services.service';
import { Service, ServiceSchema } from 'src/schemas/service.schema';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Service.name, schema: ServiceSchema }]),
  ],
  controllers: [ServicesController],
  providers: [ServicesService],
})
export class ServiceManagementModule {}
