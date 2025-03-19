import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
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
    private readonly uniqueCodeGenetator: UniqueCodeGenerator,
  ) {}

  //!--> add new service user to DB...............................................................|
  async createNewServiceUser(dto: CreateServiceUserDto, userId: string) {
    const existServiceUserFind = await this.serviceUserModel.findOne({
      staffId: dto.staffId,
      serviceId: dto.serviceId,
    });

    if (existServiceUserFind) {
      throw new ConflictException(
        'This user has been already added to selected service!',
      );
    }
    //find service is active or not
    const selectedService = await this.serviceModel.findOne({
      _id: dto.serviceId,
      status: ServiceStatus.ACTIVE,
    });

    if (!selectedService) {
      throw new ConflictException('Service does not exits');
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

    // Final service user details with status
    const newServiceUser: ServiceUsers = {
      status: ServiceUserStatus.ACTIVE,
      ...dto,
      createdBy: userId,
      createdDate: moment(new Date()).format('YYYY-MM-DD HH:mm:ss'),
    };

    const newData = new this.serviceUserModel(newServiceUser);
    const response = await newData.save();

    if (!response) {
      throw new BadRequestException('Cannot assign user to this service');
    }

    return {
      message: 'User successfully assigned to service!',
      data: response,
    };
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
}
