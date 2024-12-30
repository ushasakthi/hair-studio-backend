import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../user-management/user/user.service';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import * as argon from 'argon2';
import { JwtPayload } from './jwt/jwt.payload';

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

    const payload: JwtPayload = {
      empCode: user.userCode,
    };

    // return JWT_TOKEN to save frontend local storage
    return {
      jwtToken: await this.jwtService.sign(payload),
    };
  }

  //!--> Validate jwt token from DB.................................................................|
  async validateUser(payload: JwtPayload) {
    return await this.userService.validateSelectedUser(payload.empCode);
  }
}
