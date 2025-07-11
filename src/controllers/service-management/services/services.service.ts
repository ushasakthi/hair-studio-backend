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
import { CreateServiceDto } from './dto/create-service.dto';
import { UniqueCodeStructure } from 'src/shared/interfaces/unique-code.structure';
import * as moment from 'moment';
import {
  ServiceStatus,
  ServiceUserStatus,
} from 'src/config/enums/service.enum';
import { DropdownConverterService } from 'src/shared/dropdown-converter.service';
import { plainToInstance } from 'class-transformer';
import { GetServiceDto } from './dto/get-service.dto';
import { DropdownStructure } from 'src/shared/interfaces/dropdown.structure';
import { UpdateServiceDto } from './dto/update-service.dto';
import {
  ServiceUsers,
  ServiceUsersDocument,
} from 'src/schemas/service-users.schema';
import { PaginationStructure } from 'src/shared/interfaces/filter.structure';
import { PaginationService } from 'src/shared/table-pagination.service';

@Injectable()
export class ServicesService {
  constructor(
    @InjectModel(Service.name)
    private readonly serviceModel: Model<ServiceDocument>,

    @InjectModel(ServiceUsers.name)
    private readonly serviceUserModel: Model<ServiceUsersDocument>,

    private readonly dropdownConverterService: DropdownConverterService,
    private readonly uniqueCodeGenetator: UniqueCodeGenerator,
    private readonly paginationService: PaginationService,
  ) {}

  //!--> add new service to DB...............................................................|
  async createNewService(dto: CreateServiceDto, userId: string) {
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
  async getAllServices(filterOptions: any, selectedFields: any) {
    let { filter, paginationData } = filterOptions;

    let searchValue = filter.search;
    delete filter.search;

    let searchedFields = ['serviceName'];

    if (searchValue) {
      filter['$or'] = searchedFields.map((field) => ({
        [field]: { $regex: searchValue, $options: 'i' },
      }));
    }

    const services = await this.serviceModel
      .find(filter, selectedFields)
      .skip(paginationData.offset)
      .limit(paginationData.limit)
      .exec();

    const tableViewer: PaginationStructure = {
      data: plainToInstance(GetServiceDto, services, {
        excludeExtraneousValues: true,
      }),
      model: this.serviceModel,
      query: filter,
      currentPage: paginationData.page,
      dataLimit: paginationData.limit,
    };

    return await this.paginationService.render(tableViewer);
  }

  //!--> add all active service from DB...............................................................|
  async getAllActiveServices() {
    const selectedServiceFields = {
      _id: 1,
      serviceCode: 1,
      serviceName: 1,
      status: 1,
    };

    const services = await this.serviceModel
      .find()
      .select('_id serviceCode serviceName status')
      .exec();

    return services.filter((item: any) => item.status == ServiceStatus.ACTIVE);
  }

  //!--> Get all service for dropdown....................................................|
  async getAllServiceDropdown() {
    const services = await this.getAllActiveServices();

    const definition: DropdownStructure = {
      id: 'id',
      name: 'serviceName',
      code: 'serviceCode',
    };
    return await this.dropdownConverterService.reStructure(
      services,
      definition,
    );
  }

  //!--> Get single service ..................................................................|
  async getSingleService(id: string): Promise<GetServiceDto> {
    const singleService = await this.serviceModel.findOne({ _id: id }).exec();

    if (!singleService) {
      throw new ConflictException('Service does not exits');
    }

    return plainToInstance(GetServiceDto, singleService.toObject());
  }

  //!--> Update selected service.............................................................|
  async updateService(id: string, dto: UpdateServiceDto, userId: string) {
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

    const serviceUserStatus: number =
      updateStatus == ServiceUserStatus.ACTIVE
        ? ServiceUserStatus.ACTIVE
        : ServiceUserStatus.DISABLE;

    const updateServiceUserStatus = await this.serviceUserModel.updateMany(
      { serviceId: id },
      { status: serviceUserStatus },
    );

    if (changer.modifiedCount !== 1) {
      throw new BadRequestException(`Cannot update status of this service!`);
    }

    return { message: 'Service status updated successfully!' };
  }
}
