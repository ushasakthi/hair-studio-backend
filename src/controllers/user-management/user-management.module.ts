import { Module } from '@nestjs/common';
import { UserController } from './user/user.controller';
import { UserService } from './user/user.service';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from 'src/schemas/user.schema';
import { UserRole, UserRoleSchema } from 'src/schemas/user-role.schema';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import { DropdownConverterService } from 'src/shared/dropdown-converter.service';
import { EmailTemplateService } from 'src/templates/emails.template';
import { EmailService } from 'src/shared/email-sender.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: UserRole.name, schema: UserRoleSchema },
    ]),
  ],

  controllers: [UserController],
  providers: [
    UserService,
    UniqueCodeGenerator,
    DropdownConverterService,
    EmailTemplateService,
    EmailService,
  ],
  exports: [UserService],
})
export class UserManagementModule {}
