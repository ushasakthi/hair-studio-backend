import { Module } from '@nestjs/common';
import { UserController } from './user/user.controller';
import { UserService } from './user/user.service';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from 'src/schemas/user.schema';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import { DropdownConverterService } from 'src/shared/dropdown-converter.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],

  controllers: [UserController],
  providers: [UserService, UniqueCodeGenerator, DropdownConverterService],
  exports: [UserService],
})
export class UserManagementModule {}
