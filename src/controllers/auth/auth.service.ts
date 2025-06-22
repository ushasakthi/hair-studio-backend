import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../user-management/user/user.service';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import * as argon from 'argon2';
import { JwtPayload } from './jwt/jwt.payload';
import { ActivatedUserDto } from './dto/activated-user.dto';
import { plainToInstance } from 'class-transformer';
import { GetUser } from 'src/config/decorators/user.decorator';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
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

    const payload: JwtPayload = {
      empCode: user.userCode,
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
}
