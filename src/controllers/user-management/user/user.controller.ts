import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { UserService } from './user.service';
import { GetUser } from 'src/config/decorators/user.decorator';
import { Access } from 'src/config/decorators/role.decorator';
import { UserAccess, UserType } from 'src/config/enums/user.enum';
import { CreateUserDto } from './dto/create-user.dto';
import { GetUserDto } from './dto/get-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationFilter } from 'src/config/decorators/pagination.decorator';
import { PaginationSearchParams } from 'src/shared/interfaces/filter.structure';

@Controller('user')
export class UserController {
  constructor(private userService: UserService) {}

  //!--> Create new users.................................................................................|
  @Access([UserAccess.ADMIN])
  @Post('')
  async createNewUser(@Body() dto: CreateUserDto, @GetUser() userId: string) {
    return await this.userService.createNewUser(dto, userId);
  }

  //!--> Get all users...................................................................|
  @Access([UserAccess.ADMIN])
  @Get(':userType/all')
  async getAllUsersbyType(@Param('userType') userType: string) {
    const selectedUserFields = {
      password: 0,
    };
    return await this.userService.getAllUsersbyType(
      userType,
      selectedUserFields,
    );
  }

  //!--> Get all users...................................................................|
  @Access([UserAccess.ADMIN])
  @Post(':userType/all-pagination')
  async getPaginationUsersbyType(
    @PaginationFilter() pagination: PaginationSearchParams,
    @Param('userType') userType: string,
    @Body() filter: any,
  ) {
    const selectedUserFields = {
      password: 0,
    };

    const filterOptions = {
      filter: filter,
      paginationData: pagination.paginationData,
    };

    return await this.userService.getPaginationUsersbyType(
      filterOptions,
      userType,
      selectedUserFields,
    );
  }

  //!--> Get all users for dropdown...................................................................|
  @Access([UserAccess.ADMIN, UserAccess.HAIR_DRESSER, UserAccess.CUSTOMER])
  @Get(':userType/selection')
  async getAllUsersForDropdown(
    @Param('userType') userType: string,
    @GetUser() userId: string,
  ) {
    return await this.userService.getAllUsersForDropdown(userType, userId);
  }

  //!--> Get single user for view .........................................................................|
  @Access([UserAccess.ADMIN, UserAccess.HAIR_DRESSER, UserAccess.CUSTOMER])
  @Get(':id/single')
  async getUser(@Param('id') id: string) {
    return await this.userService.getSingleUser(id);
  }

  //!--> Update USer ......................................................................................|
  @Access([UserAccess.ADMIN])
  @Put(':id')
  async updateUser(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @GetUser() userId: string,
  ) {
    return await this.userService.updateUser(id, dto, userId);
  }

  //!--> Disable User ......................................................................................|
  @Access([UserAccess.ADMIN])
  @Put(':id/disable-user')
  async changeStatus(@Param('id') id: string, @GetUser() userId: string) {
    return await this.userService.changeStatus(id, userId);
  }

  //!--> Get all users roles...................................................................|
  @Access([UserAccess.ADMIN])
  @Get('user-roles')
  async getAllUserRoles() {
    return await this.userService.getAllUserRoles();
  }

  //!--> Get all users roles...................................................................|
  @Access([UserAccess.ADMIN])
  @Get('user-roles/select')
  async getAllUserRolesDropdown() {
    console.log('hii');
    return await this.userService.getUserRolesDrops();
  }

  //!--> Get logges user for view .........................................................................|
  @Access([UserAccess.ADMIN, UserAccess.HAIR_DRESSER, UserAccess.CUSTOMER])
  @Post('logged')
  async findLoggedUser(@Body() data: any) {
    return await this.userService.getLoggedUser(data.email);
  }
}
