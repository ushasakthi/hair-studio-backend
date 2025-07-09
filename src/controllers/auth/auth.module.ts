import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt/jwt.strategy';
import { UserManagementModule } from '../user-management/user-management.module';
import { UserService } from '../user-management/user/user.service';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from 'src/schemas/user.schema';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import { EmailService } from 'src/shared/email-sender.service';
import { EmailTemplateService } from 'src/templates/emails.template';
import {
  RolePermissions,
  RolePermissionsSchema,
} from 'src/schemas/role-permissions.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    MongooseModule.forFeature([
      { name: RolePermissions.name, schema: RolePermissionsSchema },
    ]),
    ConfigModule.forRoot(),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '24h' },
    }),
    UserManagementModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    UniqueCodeGenerator,
    EmailTemplateService,
    EmailService,
  ],
})
export class AuthModule {}
