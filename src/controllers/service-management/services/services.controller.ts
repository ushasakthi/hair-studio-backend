import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { Access } from 'src/config/decorators/role.decorator';
import { UserAccess } from 'src/config/enums/user.enum';
import { GetUser } from 'src/config/decorators/user.decorator';
import { UpdateServiceDto } from './dto/update-service.dto';
import { PaginationFilter } from 'src/config/decorators/pagination.decorator';
import { PaginationSearchParams } from 'src/shared/interfaces/filter.structure';

@Controller('services')
export class ServicesController {
  constructor(private servicesService: ServicesService) {}

  //!--> Create new service.................................................................................|
  @Access([UserAccess.ADMIN])
  @Post('')
  async createNewService(
    @Body() dto: CreateServiceDto,
    @GetUser() userId: string,
  ) {
    return await this.servicesService.createNewService(dto, userId);
  }

  //!--> Get all services...................................................................|
  @Access([UserAccess.ADMIN, UserAccess.HAIR_DRESSER, UserAccess.CUSTOMER])
  @Post('all-services')
  async getAllServices(
    @PaginationFilter() pagination: PaginationSearchParams,
    @Body() filter: any,
  ) {
    const selectedServiceFields = {
      _id: 1,
      serviceCode: 1,
      serviceName: 1,
      servicePrice: 1,
      status: 1,
      createdBy: 1,
      createdDate: 1,
    };

    const filterOptions = {
      filter: filter,
      paginationData: pagination.paginationData,
    };
    return await this.servicesService.getAllServices(
      filterOptions,
      selectedServiceFields,
    );
  }

  //!--> Get all active services...................................................................|
  @Access([UserAccess.ADMIN, UserAccess.HAIR_DRESSER, UserAccess.CUSTOMER])
  @Get('active')
  async getAllActiveServices() {
    return await this.servicesService.getAllActiveServices();
  }

  //!--> Get all service for dropdown...................................................................|
  @Access([UserAccess.ADMIN, UserAccess.HAIR_DRESSER, UserAccess.CUSTOMER])
  @Get('selection')
  async getAllServiceDropdown() {
    return await this.servicesService.getAllServiceDropdown();
  }

  //!--> Get single service for view .........................................................................|
  @Access([UserAccess.ADMIN, UserAccess.HAIR_DRESSER, UserAccess.CUSTOMER])
  @Get(':id')
  async getService(@Param('id') id: string) {
    return await this.servicesService.getSingleService(id);
  }

  //!--> Update service ......................................................................................|
  @Access([UserAccess.ADMIN])
  @Put(':id')
  async updateService(
    @Param('id') id: string,
    @Body() dto: UpdateServiceDto,
    @GetUser() userId: string,
  ) {
    return await this.servicesService.updateService(id, dto, userId);
  }

  //!--> change service status ......................................................................................|
  @Access([UserAccess.ADMIN])
  @Put(':id/disable')
  async changeStatus(@Param('id') id: string, @GetUser() userId: string) {
    return await this.servicesService.changeStatus(id, userId);
  }
}
