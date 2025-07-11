import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from 'src/schemas/user.schema';
import * as generator from 'generate-password';
import * as argon from 'argon2';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import { UniqueCodeStructure } from 'src/shared/interfaces/unique-code.structure';
import { CreateUserDto } from './dto/create-user.dto';
import { GetUserDto } from './dto/get-user.dto';
import { plainToInstance } from 'class-transformer';
import { DropdownStructure } from 'src/shared/interfaces/dropdown.structure';
import { DropdownConverterService } from 'src/shared/dropdown-converter.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { EmailTemplateService } from 'src/templates/emails.template';
import * as cheerio from 'cheerio';
import { EmailService } from 'src/shared/email-sender.service';
import { EmailStructure } from 'src/shared/interfaces/email.structure';
import { UserRole, UserRoleDocument } from 'src/schemas/user-role.schema';
import { UserPrefix } from 'src/config/enums/user.enum';
import { GetRoleDto } from './dto/get-role-dto';
import { PaginationStructure } from 'src/shared/interfaces/filter.structure';
import { PaginationService } from 'src/shared/table-pagination.service';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(UserRole.name)
    private readonly userRoleModel: Model<UserRoleDocument>,

    private readonly dropdownConverterService: DropdownConverterService,
    private readonly uniqueCodeGenetator: UniqueCodeGenerator,
    private readonly emailTemplateService: EmailTemplateService,
    private readonly paginationService: PaginationService,
    private emailSender: EmailService,
  ) {}

  //!--> add new user to DB...............................................................|
  async createNewUser(dto: CreateUserDto, userId: string) {
    const existUserMail = await this.userModel.findOne({
      email: dto.email,
    });

    if (existUserMail) {
      throw new ConflictException('This email has been already registered!');
    }

    // Generate a random password
    const password = await generator.generate({
      length: 8,
      numbers: true,
    });

    console.log('password', password);
    // Encrypt the password
    const encryptedPassword = await argon.hash(password);

    const tempString = await this.emailTemplateService.SendPassword(
      dto.name,
      dto.email,
      password,
    );

    const $ = cheerio.load(tempString);
    const modifiedHtml = $.html();

    const emailData: EmailStructure = {
      receiver: dto.email,
      heading: `${dto.userType} Account Creation`,
      template: modifiedHtml,
    };

    // Request to starting the mail service
    const mailStatus = await this.emailSender.sendEmail(emailData);

    if (!mailStatus) {
      throw new BadRequestException(
        'Sorry, password cannot be sent to this email!',
      );
    }

    const uniqueCodeObject: UniqueCodeStructure = {
      dataModel: this.userModel,
      prefix: UserPrefix[dto.userType],
      uniqueField: 'userCode',
    };

    const uniqueCode =
      await this.uniqueCodeGenetator.create_newUniqueCode(uniqueCodeObject);

    // Final user details with the encrypted password
    const newUser: User = {
      userCode: uniqueCode.requestId,
      ...dto,
      status: dto.status,
      password: encryptedPassword,
      resetOtp: '',
    };

    const newData = new this.userModel(newUser);
    const response = await newData.save();

    if (!response) {
      throw new BadRequestException(`Cannot create this ${dto.userType}`);
    }

    return { message: `${dto.userType} created successfully!`, data: response };
  }

  async getAllUsersbyType(
    userType: string,
    selectedFields: any,
  ): Promise<GetUserDto[]> {
    const users = await this.userModel
      .find({ userType: userType })
      .select(selectedFields)
      .populate({
        path: 'roleId',
        select: '_id roleName', // Include only _id and roleName
      });

    return plainToInstance(GetUserDto, users, {
      excludeExtraneousValues: true,
    });
  }

  async getPaginationUsersbyType(
    filterOptions: any,
    userType: string,
    selectedFields: any,
  ) {
    let { filter, paginationData } = filterOptions;

    let searchValue = filter.search;
    delete filter.search;

    let searchedFields = ['userCode', 'name', 'email', 'mobile'];

    if (searchValue) {
      filter['$or'] = searchedFields.map((field) => ({
        [field]: { $regex: searchValue, $options: 'i' },
      }));
    }

    filter.userType = { $in: userType };

    const users = await this.userModel
      .find(filter)
      .select(selectedFields)
      .populate({
        path: 'roleId',
        select: '_id roleName', // Include only _id and roleName
      })
      .skip(paginationData.offset)
      .limit(paginationData.limit);

    // return plainToInstance(GetUserDto, users, {
    //   excludeExtraneousValues: true,
    // });

    const tableViewer: PaginationStructure = {
      data: plainToInstance(GetUserDto, users, {
        excludeExtraneousValues: true,
      }),
      model: this.userModel,
      query: filter,
      currentPage: paginationData.page,
      dataLimit: paginationData.limit,
    };

    return await this.paginationService.render(tableViewer);
  }

  //!--> Get all users for dropdown....................................................|
  async getAllUsersForDropdown(userType: string, userId: string): Promise<any> {
    const loggedUser = await this.userModel.findOne({ _id: userId }).exec();

    const selectedUserFields = { _id: 1, name: 1, userCode: 1, status: 1 };
    let users = await this.getAllUsersbyType(userType, selectedUserFields);

    if (userType == loggedUser.userType) {
      users = users.filter((user) => user.id == userId);
    }

    const definition: DropdownStructure = {
      id: 'id',
      name: 'name',
      code: 'userCode',
    };

    return await this.dropdownConverterService.reStructure(
      users.filter((item) => item.status == true),
      definition,
    );
  }

  //!--> Get single user ..................................................................|
  async getSingleUser(id: string): Promise<GetUserDto> {
    const singleUser = await this.userModel
      .findOne({ _id: id })
      .populate('roleId')
      .select('-password -resetOtp')
      .exec();

    if (!singleUser) {
      throw new ConflictException('Account does not exits');
    }

    return plainToInstance(GetUserDto, singleUser.toObject());
  }

  //!--> Update selected user.............................................................|
  async updateUser(id: string, dto: UpdateUserDto, userId: string) {
    const existingUser = await this.userModel.findOne({ _id: id }).exec();

    if (!existingUser) {
      throw new ConflictException('Account not found');
    }

    // const userExists = await this.userModel
    //   .findOne({ email: dto.email, userType: dto.userType, _id: { $ne: id } })
    //   .exec();

    // if (userExists) {
    //   throw new ConflictException('Email already exists');
    // }

    const updateUser = await this.userModel.updateOne(
      { _id: id },
      { $set: dto },
    );

    if (updateUser.matchedCount !== 1) {
      throw new UnprocessableEntityException('Cannot update this account');
    }

    return { message: 'Account updated successfully!' };
  }

  //!--> Change user status...............................................................|
  async changeStatus(id: string, userId: string) {
    const existingUser = await this.userModel.findOne({ _id: id }).exec();

    if (!existingUser) {
      throw new ConflictException('User not found!');
    }

    const status: boolean = existingUser.status;
    const updateStatus: boolean = !status;

    if (updateStatus === false) {
      if (userId === id) {
        throw new ConflictException('Cannot disable your account!');
      }
    }

    const changer = await this.userModel.updateOne(
      { _id: id },
      { $set: { status: updateStatus } },
    );

    if (changer.modifiedCount !== 1) {
      let change = null;

      if (updateStatus === true) {
        change = 'enable';
      } else {
        change = 'disable';
      }
      throw new BadRequestException(`Cannot ${change} this Account!`);
    }

    if (updateStatus === true) {
      return { message: 'Account enabled successfully!' };
    } else {
      return { message: 'Account disabled successfully!' };
    }
  }

  //!--> Find user, for login.............................................................|
  async findSelectedUser(email: string) {
    const user = await this.userModel
      .findOne({ email: email })
      .populate('roleId');
    return user;
  }

  //!--> Validate user (payload), to access.........................................................|
  async validateSelectedUser(userCode: string) {
    const user = await this.userModel.findOne({ userCode: userCode });
    if (!user) {
      throw new UnauthorizedException('Unauthorized user!');
    }

    if (user.status !== true) {
      throw new UnauthorizedException('Unauthorized user!');
    }

    // Payload for RBAC authorization
    const existUser = {
      userId: user.id,
      name: user.name,
      userType: user.userType,
      roleId: user.roleId,
    };

    return existUser;
  }

  //!--> Get user roles ..................................................................|
  async getUserRolesDrops() {
    const userRoles = await this.userRoleModel.find();

    const definition: DropdownStructure = {
      id: '_id',
      name: 'roleName',
      code: '',
    };

    return await this.dropdownConverterService.reStructure(
      userRoles,
      definition,
    );
  }

  //!--> Get user roles ..................................................................|
  async getAllUserRoles(): Promise<GetRoleDto[]> {
    const userRoles = await this.userRoleModel.find();

    return plainToInstance(
      GetRoleDto,
      userRoles.map((role) => role.toObject()),
    );
  }

  //!--> Get single user ..................................................................|
  async getLoggedUser(email: string): Promise<GetUserDto> {
    const singleUser = await this.userModel
      .findOne({ email: email })
      .select('-password -roleId -resetOtp')
      .exec();

    if (!singleUser) {
      throw new ConflictException('Account does not exits');
    }

    return plainToInstance(GetUserDto, singleUser.toObject());
  }
}
