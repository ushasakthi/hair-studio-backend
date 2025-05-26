import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  ServiceUsers,
  ServiceUsersDocument,
} from 'src/schemas/service-users.schema';
import { Service, ServiceDocument } from 'src/schemas/service.schema';
import { DropdownConverterService } from 'src/shared/dropdown-converter.service';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import { CreateServiceUserDto } from './dto/create-service-user.dto';
import {
  ServiceStatus,
  ServiceUserStatus,
} from 'src/config/enums/service.enum';
import * as moment from 'moment';
import { User, UserDocument } from 'src/schemas/user.schema';
import { UserType } from 'src/config/enums/user.enum';
import { DropdownStructure } from 'src/shared/interfaces/dropdown.structure';

@Injectable()
export class ServiceUsersService {
  constructor(
    @InjectModel(Service.name)
    private readonly serviceModel: Model<ServiceDocument>,

    @InjectModel(ServiceUsers.name)
    private readonly serviceUserModel: Model<ServiceUsersDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    private readonly dropdownConverterService: DropdownConverterService,
  ) {}

  //!--> add new service user to DB...............................................................|
  async createNewServiceUser(dto: CreateServiceUserDto, userId: string) {
    const existServiceUserFind = await this.serviceUserModel.findOne({
      staffId: dto.staffId,
      serviceId: { $in: dto.serviceId }, // Check if any value in the array exists
    });

    if (existServiceUserFind) {
      throw new ConflictException(
        'This user has already been added to one of the selected services!',
      );
    }
    //find service is active or not
    const selectedService = await this.serviceModel.findOne({
      _id: { $in: dto.serviceId }, // Check if any service ID exists in the array
      status: ServiceStatus.ACTIVE,
    });

    if (!selectedService) {
      throw new ConflictException(
        'No active service found for the provided service IDs.',
      );
    }

    //find service is active or not
    const selectedStaff = await this.userModel.findOne({
      _id: dto.staffId,
      status: true,
      userType: UserType.HAIR_DRESSER,
    });

    if (!selectedStaff) {
      throw new ConflictException('User does not exits');
    }

    try {
      const newServiceUsers = dto.serviceId.map((serviceId) => ({
        status: ServiceUserStatus.ACTIVE,
        staffId: dto.staffId, // Keep other properties from dto
        serviceId: serviceId, // Assign each ID separately
        createdBy: userId,
        createdDate: moment().format('YYYY-MM-DD HH:mm:ss'),
      }));

      // Insert multiple records at once
      const response = await this.serviceUserModel.insertMany(newServiceUsers);

      return response; // Return inserted records if needed
    } catch (error) {
      throw new BadRequestException('Cannot assign user to these services');
    }
  }

  //!--> Change service user status...............................................................|
  async changeStatus(id: string, userId: string) {
    const existingServiceUserRecord = await this.serviceUserModel.findOne({
      _id: id,
    });

    if (!existingServiceUserRecord) {
      throw new ConflictException('Servie user record not found!');
    }

    const status: number = existingServiceUserRecord.status;
    const updateStatus: number =
      status == ServiceUserStatus.ACTIVE
        ? ServiceUserStatus.DISABLE
        : ServiceUserStatus.ACTIVE;

    const changer = await this.serviceUserModel.updateOne(
      { _id: id },
      { $set: { status: updateStatus } },
    );

    if (changer.modifiedCount !== 1) {
      throw new BadRequestException(
        `Cannot update status of this service user!`,
      );
    }

    return { message: 'Service user status updated successfully!' };
  }

  //!--> add all service users from DB...............................................................|
  async getAllServiceUsers(): Promise<any[]> {
    const serviceUsers = await this.serviceUserModel
      .find()
      .populate('staffId')
      .populate('serviceId');

    return serviceUsers;
  }

  //!--> get service of staff from DB...............................................................|
  async getstaffServices(staffId: string): Promise<any[]> {
    const staffServices = await this.serviceUserModel
      .find({ staffId: staffId })
      .populate('serviceId');

    return staffServices;
  }

  //!--> delete service user assigned record...............................................................|
  async deleteStaffService(id: string, userId: string) {
    const existingServiceUserRecord = await this.serviceUserModel.findOne({
      _id: id,
    });

    if (!existingServiceUserRecord) {
      throw new ConflictException('Servie user record not found!');
    }

    const changer = await this.serviceUserModel.deleteOne({ _id: id });

    if (changer.deletedCount !== 1) {
      throw new BadRequestException(
        `Cannot delete record of this service user!`,
      );
    }

    return { message: 'Service user record has been deleted successfully!' };
  }

  //!--> get staffs of services from DB...............................................................|
  async getServiceStaffs(serviceId: string): Promise<any[]> {
    const activeStaffs = await this.serviceUserModel
      .find({ serviceId: serviceId, status: ServiceUserStatus.ACTIVE })
      .populate('staffId');

    const definition: DropdownStructure = {
      id: 'staffId.id',
      name: 'staffId.name',
      code: '',
    };

    return await this.dropdownConverterService.reStructure(
      activeStaffs,
      definition,
    );
  }
}
