import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { UserService } from './user.service';
import { GetUser } from 'src/config/decorators/user.decorator';
import { Access } from 'src/config/decorators/role.decorator';
import { UserAccess, UserType } from 'src/config/enums/user.enum';
import { CreateUserDto } from './dto/create-user.dto';
import { GetUserDto } from './dto/get-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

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
  @Get(':userType')
  async getAllUsersbyType(@Param('userType') userType: string) {
    const selectedUserFields = {
      _id: 1,
      name: 1,
      email: 1,
      mobile: 1,
      status: 1,
      dob: 1,
      addessLine1: 1,
      addressLine2: 1,
      city: 1,
      verificationNumber: 1,
      gender: 1,
    };
    return await this.userService.getAllUsersbyType(
      userType,
      selectedUserFields,
    );
  }

  //!--> Get all users for dropdown...................................................................|
  @Access([UserAccess.ADMIN, UserAccess.HAIR_DRESSER, UserAccess.CUSTOMER])
  @Get(':userType/selection')
  async getAllUsersForDropdown(@Param('userType') userType: string) {
    return await this.userService.getAllUsersForDropdown(userType);
  }

  //!--> Get single user for view .........................................................................|
  @Access([UserAccess.ADMIN, UserAccess.HAIR_DRESSER, UserAccess.CUSTOMER])
  @Get(':id')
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
}
