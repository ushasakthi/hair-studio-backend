import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Service, ServiceDocument } from 'src/schemas/service.schema';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import { ServiceDto } from './dto/service.dto';
import { UniqueCodeStructure } from 'src/shared/interfaces/unique-code.structure';
import * as moment from 'moment';
import { ServiceStatus } from 'src/config/enums/service.enum';

@Injectable()
export class ServicesService {
  constructor(
    @InjectModel(Service.name)
    private readonly serviceModel: Model<ServiceDocument>,

    private readonly uniqueCodeGenetator: UniqueCodeGenerator,
  ) {}

  //!--> add new service to DB...............................................................|
  async createNewService(dto: ServiceDto, userId: string) {
    const existServiceName = await this.serviceModel.findOne({
      serviceName: dto.serviceName,
    });

    if (existServiceName) {
      throw new ConflictException('This service name has been already added!');
    }

    const uniqueCodeObject: UniqueCodeStructure = {
      dataModel: this.serviceModel,
      prefix: 'S-',
      uniqueField: 'serviceCode',
    };

    const uniqueCode =
      await this.uniqueCodeGenetator.create_newUniqueCode(uniqueCodeObject);

    // Final service details with code
    const newService: Service = {
      serviceCode: uniqueCode.requestId,
      status: ServiceStatus.ACTIVE,
      ...dto,
      createdBy: userId,
      createdDate: moment(new Date()).format('YYYY-MM-DD HH:mm:ss'),
    };

    const newData = new this.serviceModel(newService);
    const response = await newData.save();

    if (!response) {
      throw new BadRequestException('Cannot create this service');
    }

    return { message: 'Service created successfully!', data: response };
  }

  //!--> add all service from DB...............................................................|
  async getAllServices(): Promise<any> {
    const services = await this.serviceModel.find().exec();

    return services;
  }

  //!--> add all active service from DB...............................................................|
  async getAllActiveServices(): Promise<any> {
    const activeServices = await this.serviceModel
      .find({ status: ServiceStatus.ACTIVE })
      .exec();

    return activeServices;
  }

  //!--> Get all service for dropdown....................................................|
  async getAllServiceDropdown() {
    const services = await this.serviceModel
      .find({ status: ServiceStatus.ACTIVE })
      .select('_id name ')
      .exec();

    return services;
  }

  //!--> Get single service ..................................................................|
  async getSingleService(id: string) {
    const singleService = await this.serviceModel.findOne({ _id: id }).exec();

    if (!singleService) {
      throw new ConflictException('Service does not exits');
    }

    return singleService;
  }

  //!--> Update selected service.............................................................|
  async updateService(id: string, dto: ServiceDto, userId: string) {
    const existingService = await this.serviceModel.findOne({ _id: id }).exec();

    if (!existingService) {
      throw new ConflictException('Service not found');
    }

    const serviceExists = await this.serviceModel
      .findOne({
        serviceName: dto.serviceName,
        _id: { $ne: id },
      })
      .exec();

    if (serviceExists) {
      throw new ConflictException('Service Name already exists');
    }

    const updateService = await this.serviceModel.updateOne(
      { _id: id },
      { $set: dto },
    );

    if (updateService.matchedCount !== 1) {
      throw new UnprocessableEntityException('Cannot update this service');
    }

    return { message: 'Service updated successfully!' };
  }

  //!--> Change service status...............................................................|
  async changeStatus(id: string, userId: string) {
    const existingService = await this.serviceModel.findOne({ _id: id }).exec();

    if (!existingService) {
      throw new ConflictException('Servie not found!');
    }

    const status: number = existingService.status;
    const updateStatus: number =
      status == ServiceStatus.ACTIVE
        ? ServiceStatus.DISABLE
        : ServiceStatus.ACTIVE;

    const changer = await this.serviceModel.updateOne(
      { _id: id },
      { $set: { status: updateStatus } },
    );

    if (changer.modifiedCount !== 1) {
      throw new BadRequestException(`Cannot update status of this service!`);
    }

    return { message: 'Service status updated successfully!' };
  }
}
