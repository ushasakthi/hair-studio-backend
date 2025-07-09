import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserService } from '../user-management/user/user.service';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import * as argon from 'argon2';
import { JwtPayload } from './jwt/jwt.payload';
import { ActivatedUserDto } from './dto/activated-user.dto';
import { plainToInstance } from 'class-transformer';
import { GetUser } from 'src/config/decorators/user.decorator';
import { RegisterDto } from './dto/register.dto';
import { User, UserDocument } from 'src/schemas/user.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { EmailService } from 'src/shared/email-sender.service';
import { EmailTemplateService } from 'src/templates/emails.template';
import { EmailStructure } from 'src/shared/interfaces/email.structure';
import * as cheerio from 'cheerio';
import { UniqueCodeStructure } from 'src/shared/interfaces/unique-code.structure';
import { UserPrefix, UserType } from 'src/config/enums/user.enum';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import {
  RolePermissions,
  RolePermissionsDocument,
} from 'src/schemas/role-permissions.schema';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(RolePermissions.name)
    private readonly rolePermissionsModel: Model<RolePermissionsDocument>,

    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly emailTemplateService: EmailTemplateService,
    private emailSender: EmailService,
    private readonly uniqueCodeGenetator: UniqueCodeGenerator,
  ) {}

  //!--> Login exist user............................................................................|
  async login(dto: LoginDto) {
    const user = await this.userService.findSelectedUser(dto.username);

    if (!user) {
      throw new UnauthorizedException('Incorrect credentials!');
    }

    const pwdMatches = await argon.verify(user.password, dto.password);

    if (!pwdMatches) {
      throw new UnauthorizedException('Incorrect credentials!1');
    }

    if (user.status !== true) {
      throw new UnauthorizedException('Unauthorized access!');
    }

    // Create activated user object
    const activeUser = plainToInstance(ActivatedUserDto, user, {
      excludeExtraneousValues: true,
    });

    let permissions = [];

    if (user.userType == UserType.ADMIN) {
      const rolePermissions = await this.rolePermissionsModel
        .find({ roleId: (user.roleId as any)._id.toString() })
        .populate({ path: 'permId' })
        .exec();

      permissions = rolePermissions.map((perm: any) => +perm.permId.permNo);
    }

    activeUser.permissions = permissions;

    const payload: JwtPayload = {
      empCode: user.userCode,
      id: user._id,
    };

    // return JWT_TOKEN to save frontend local storage
    return {
      jwtToken: await this.jwtService.sign(payload, {
        secret: process.env.JWT_SECRET,
      }),
      userData: JSON.stringify(activeUser),
    };
  }

  //!--> Validate jwt token from DB.................................................................|
  async validateUser(payload: JwtPayload) {
    return await this.userService.validateSelectedUser(payload.empCode);
  }

  async accessRoute(@GetUser() userId: string) {
    if (userId) {
      return true;
    }

    return false;
  }

  //!--> Register new customer ............................................................................|
  async register(dto: RegisterDto) {
    const existUserMail = await this.userModel.findOne({
      email: dto.email,
    });

    if (existUserMail) {
      throw new ConflictException('This email has been already registered!');
    }

    if (dto.password !== dto.confirmPassword) {
      throw new ConflictException('Confirm Password Does Not Match!');
    }

    const encryptedPassword = await argon.hash(dto.password);

    const tempString = await this.emailTemplateService.confirmRegistration(
      dto.name,
      dto.email,
    );

    const $ = cheerio.load(tempString);
    const modifiedHtml = $.html();

    const emailData: EmailStructure = {
      receiver: dto.email,
      heading: 'Customer Account Registration',
      template: modifiedHtml,
    };

    // Request to starting the mail service
    const mailStatus = await this.emailSender.sendEmail(emailData);

    if (!mailStatus) {
      throw new BadRequestException(
        'Sorry, confirmation cannot be sent to this email!',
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
      password: encryptedPassword,
      status: true,
      resetOtp: '',
      roleId: null,
      addressLine2: null,
      dob: null,
    };

    const newData = new this.userModel(newUser);
    const response = await newData.save();

    if (!response) {
      throw new BadRequestException('Cannot create this customer');
    }

    return { message: 'Customer created successfully!', data: response };
  }

  //!--> Reset password ............................................................................|
  async resetPasswordRequest(dto: any) {
    const existUserMail = await this.userModel.findOne({
      email: dto.email,
    });

    if (!existUserMail) {
      throw new ConflictException('Account Cannot be found');
    }

    var num1 = new Date().valueOf();
    var num2 = Math.random().toString(36).substring(10);
    var resetOtp = num1 + num2;

    const changer = await this.userModel.updateOne(
      { email: existUserMail.email },
      { $set: { resetOtp: resetOtp } },
    );

    const tempString = await this.emailTemplateService.resetPasswordRequest(
      existUserMail.name,
      existUserMail.email,
      resetOtp,
    );

    const $ = cheerio.load(tempString);
    const modifiedHtml = $.html();

    const emailData: EmailStructure = {
      receiver: dto.email,
      heading: 'Reset Password Request',
      template: modifiedHtml,
    };

    // Request to starting the mail service
    const mailStatus = await this.emailSender.sendEmail(emailData);

    if (!mailStatus) {
      throw new BadRequestException(
        'Sorry, confirmation cannot be sent to this email!',
      );
    }

    return { message: 'Reset Password Email Has Sent' };
  }

  //!--> Reset password ............................................................................|
  async resetpassword(dto: any) {
    const userRecord = await this.userModel.findOne({
      email: dto.email,
      resetOtp: dto.v_code,
    });

    if (!userRecord) {
      throw new ConflictException('Invaild Email or Recovery Code');
    }

    const encryptedPassword = await argon.hash(dto.password);

    const changer = await this.userModel.updateOne(
      { email: userRecord.email },
      { $set: { password: encryptedPassword, resetOtp: null } },
    );

    return { message: 'Password reset successfully!' };
  }
}
