import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Public } from 'src/config/decorators/public.decorator';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(private authservice: AuthService) {}

  @Public()
  @HttpCode(200)
  @Post('login')
  async login(@Body() dto: LoginDto) {
    return await this.authservice.login(dto);
  }

  @Public()
  @HttpCode(200)
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return await this.authservice.register(dto);
  }

  @Public()
  @HttpCode(200)
  @Post('resetrequest')
  async resetPasswordRequest(@Body() data: any) {
    return await this.authservice.resetPasswordRequest(data);
  }

  @Public()
  @HttpCode(200)
  @Post('resetpassword')
  async resetpassword(@Body() data: any) {
    return await this.authservice.resetpassword(data);
  }

  //!--> Validate with front-end auth guard.............................................|
  @Get('access-route')
  async accessRoute() {
    return true;
  }
}
