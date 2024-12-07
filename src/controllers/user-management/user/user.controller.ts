import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { UserService } from './user.service';
import { UserDto } from './dto/user.dto';
import { GetUser } from 'src/config/decorators/user.decorator';
import { Access } from 'src/config/decorators/role.decorator';
import { UserAccess, UserType } from 'src/config/enums/user.enum';

@Controller('user')
export class UserController {
  constructor(private userService: UserService) {}

  //!--> Create new users.................................................................................|
  // @Access(UserAccess.ADMIN)
  @Post('create')
  async createNewUser(@Body() dto: UserDto, @GetUser() userId: string) {
    return await this.userService.createNewUser(dto, userId);
  }

  //!--> Get all users...................................................................|
  // @Access(UserAccess.ALL)
  @Get('all/:userType')
  async getAllUsersbyType(@Param('userType') userType: string) {
    return await this.userService.getAllUsersbyType(userType);
  }

  //!--> Get all users for dropdown...................................................................|
  @Access(UserAccess.ALL)
  @Get('all-dropdown/:userType')
  async getAllUsersForDropdown(@Param('userType') userType: string) {
    return await this.userService.getAllUsersForDropdown(userType);
  }

  //!--> Get single user for view .........................................................................|
  @Access(UserAccess.ALL)
  @Get('detailed-user/:id')
  async getUser(@Param('id') id: string) {
    return await this.userService.getSingleUser(id);
  }

  //!--> Update USer ......................................................................................|
  @Access(UserAccess.ADMIN)
  @Put('update/:id')
  async updateUser(
    @Param('id') id: string,
    @Body() dto: UserDto,
    @GetUser() userId: string,
  ) {
    return await this.userService.updateUser(id, dto, userId);
  }

  //!--> Disable User ......................................................................................|
  @Access(UserAccess.ADMIN)
  @Get('change/:id')
  async changeStatus(@Param('id') id: string, @GetUser() userId: string) {
    return await this.userService.changeStatus(id, userId);
  }
}
