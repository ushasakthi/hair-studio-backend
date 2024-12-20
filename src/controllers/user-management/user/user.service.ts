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
import { UserDto } from './dto/user.dto';
import * as generator from 'generate-password';
import * as argon from 'argon2';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import { UniqueCodeStructure } from 'src/shared/interfaces/unique-code.structure';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    private readonly uniqueCodeGenetator: UniqueCodeGenerator,
  ) {}

  //!--> add new user to DB...............................................................|
  async createNewUser(dto: UserDto, userId: string) {
    const existUserMail = await this.userModel.findOne({
      email: dto.email,
      userType: dto.userType,
    });

    if (existUserMail) {
      throw new ConflictException('This email has been already registered!');
    }

    // Generate a random password
    const password = await generator.generate({
      length: 8,
      numbers: true,
    });

    // Encrypt the password
    const encryptedPassword = await argon.hash(password);

    const uniqueCodeObject: UniqueCodeStructure = {
      dataModel: this.userModel,
      prefix: 'U-',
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
      throw new BadRequestException('Cannot create this user');
    }

    return { message: 'User created successfully!', data: response };
  }

  async getAllUsersbyType(userType: string): Promise<any> {
    const users = await this.userModel
      .find({ userType: userType, status: true })
      .exec();

    return users;
  }

  //!--> Get all users for dropdown....................................................|
  async getAllUsersForDropdown(userType: string) {
    const users = await this.userModel
      .find({ userType: userType, status: true })
      .select('_id name ')
      .exec();

    return users;
  }

  //!--> Get single user ..................................................................|
  async getSingleUser(id: string) {
    const singleUser = await this.userModel.findOne({ _id: id }).exec();

    if (!singleUser) {
      throw new ConflictException('User does not exits');
    }

    return singleUser;
  }

  //!--> Update selected user.............................................................|
  async updateUser(id: string, dto: UserDto, userId: string) {
    const existingUser = await this.userModel.findOne({ _id: id }).exec();

    if (!existingUser) {
      throw new ConflictException('User not found');
    }

    const userExists = await this.userModel
      .findOne({ email: dto.email, userType: dto.userType, _id: { $ne: id } })
      .exec();

    if (userExists) {
      throw new ConflictException('Email already exists');
    }

    const updateUser = await this.userModel.updateOne(
      { _id: id },
      { $set: dto },
    );

    if (updateUser.matchedCount !== 1) {
      throw new UnprocessableEntityException('Cannot update this user');
    }

    return { message: 'User updated successfully!' };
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
      throw new BadRequestException(`Cannot ${change} this user!`);
    }

    if (updateStatus === true) {
      return { message: 'User enabled successfully!' };
    } else {
      return { message: 'User disabled successfully!' };
    }
  }

  //!--> Find user, for login.............................................................|
  async findSelectedUser(email: string) {
    const user = await this.userModel.findOne({ email: email });
    return user;
  }

  //!--> Validate user, to access.........................................................|
  async validateSelectedUser(id: string) {
    const user = await this.userModel.findById(id);

    if (!user) {
      throw new UnauthorizedException('Unauthorized user!');
    }

    if (user.status !== true) {
      throw new UnauthorizedException('Unauthorized user!');
    }

    // Payload for RBAC authorization
    const existUser = {
      userId: user.id,
      name: user.firstname,
      userType: user.userType,
    };

    return existUser;
  }
}
