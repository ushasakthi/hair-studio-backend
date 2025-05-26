import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { ServiceUsersService } from './service-users.service';
import { UserAccess } from 'src/config/enums/user.enum';
import { Access } from 'src/config/decorators/role.decorator';
import { CreateServiceUserDto } from './dto/create-service-user.dto';
import { GetUser } from 'src/config/decorators/user.decorator';

@Controller('service-users')
export class ServiceUsersController {
  constructor(private serviceUserService: ServiceUsersService) {}

  //!--> Create new service user.................................................................................|
  @Access([UserAccess.ADMIN])
  @Post('')
  async addServiceUser(
    @Body() dto: CreateServiceUserDto,
    @GetUser() userId: string,
  ) {
    return await this.serviceUserService.createNewServiceUser(dto, userId);
  }

  //!--> Update service user status......................................................................................|
  @Access([UserAccess.ADMIN])
  @Put(':id')
  async changeStatus(@Param('id') id: string, @GetUser() userId: string) {
    return await this.serviceUserService.changeStatus(id, userId);
  }

  //!--> Get all services...................................................................|
  @Access([UserAccess.ADMIN])
  @Get('')
  async getAllServiceUsers() {
    return await this.serviceUserService.getAllServiceUsers();
  }

  //!--> Get staff all services...................................................................|
  @Access([UserAccess.ADMIN])
  @Get(':staffId/service')
  async getstaffServices(@Param('staffId') staffId: string) {
    return await this.serviceUserService.getstaffServices(staffId);
  }

  //!--> delete service user assigned record...............................................................|
  @Access([UserAccess.ADMIN])
  @Delete(':id')
  async deleteStaffService(@Param('id') id: string, @GetUser() userId: string) {
    return await this.serviceUserService.deleteStaffService(id, userId);
  }

  //!--> Get services of all staffs...................................................................|
  @Get(':serviceId/staff')
  async getServiceStaffs(@Param('serviceId') serviceId: string) {
    return await this.serviceUserService.getServiceStaffs(serviceId);
  }
}
