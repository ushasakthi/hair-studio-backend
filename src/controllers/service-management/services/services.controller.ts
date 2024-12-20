import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServiceDto } from './dto/service.dto';
import { Access } from 'src/config/decorators/role.decorator';
import { UserAccess } from 'src/config/enums/user.enum';
import { GetUser } from 'src/config/decorators/user.decorator';

@Controller('services')
export class ServicesController {
  constructor(private servicesService: ServicesService) {}

  //!--> Create new service.................................................................................|
  @Access([UserAccess.ADMIN])
  @Post('create')
  async createNewService(@Body() dto: ServiceDto, @GetUser() userId: string) {
    return await this.servicesService.createNewService(dto, userId);
  }

  //!--> Get all services...................................................................|
  @Access([UserAccess.ADMIN, UserAccess.HAIR_DRESSER, UserAccess.CUSTOMER])
  @Get('all')
  async getAllServices() {
    return await this.servicesService.getAllServices();
  }

  //!--> Get all active services...................................................................|
  @Access([UserAccess.ADMIN, UserAccess.HAIR_DRESSER, UserAccess.CUSTOMER])
  @Get('active')
  async getAllActiveServices() {
    return await this.servicesService.getAllActiveServices();
  }

  //!--> Get all service for dropdown...................................................................|
  @Access([UserAccess.ADMIN, UserAccess.HAIR_DRESSER, UserAccess.CUSTOMER])
  @Get('all-dropdown')
  async getAllServiceDropdown() {
    return await this.servicesService.getAllServiceDropdown();
  }

  //!--> Get single service for view .........................................................................|
  @Access([UserAccess.ADMIN, UserAccess.HAIR_DRESSER, UserAccess.CUSTOMER])
  @Get('detailed-service/:id')
  async getUser(@Param('id') id: string) {
    return await this.servicesService.getSingleService(id);
  }

  //!--> Update service ......................................................................................|
  @Access([UserAccess.ADMIN])
  @Put('update/:id')
  async updateUser(
    @Param('id') id: string,
    @Body() dto: ServiceDto,
    @GetUser() userId: string,
  ) {
    return await this.servicesService.updateService(id, dto, userId);
  }

  //!--> change service status ......................................................................................|
  @Access([UserAccess.ADMIN])
  @Get('change/:id')
  async changeStatus(@Param('id') id: string, @GetUser() userId: string) {
    return await this.servicesService.changeStatus(id, userId);
  }
}
