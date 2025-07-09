import { Module } from '@nestjs/common';
import { BookingsController } from './bookings/bookings.controller';
import { BookingsService } from './bookings/bookings.service';
import { DropdownConverterService } from 'src/shared/dropdown-converter.service';
import { EmailService } from 'src/shared/email-sender.service';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import { EmailTemplateService } from 'src/templates/emails.template';
import { Booking, BookingSchema } from 'src/schemas/booking.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from 'src/schemas/user.schema';
import { Service, ServiceSchema } from 'src/schemas/service.schema';
import {
  ServiceUsers,
  ServiceUsersSchema,
} from 'src/schemas/service-users.schema';
import { Slots, SlotsSchema } from 'src/schemas/slots.schema';
import {
  BookingSlots,
  BookingSlotsSchema,
} from 'src/schemas/booking-slots.schema';
import { BookingLog, BookingLogSchema } from 'src/schemas/booking-log.schema';
import { CollectionModule } from '../collection/collection.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Booking.name, schema: BookingSchema },
      { name: BookingSlots.name, schema: BookingSlotsSchema },
      { name: User.name, schema: UserSchema },
      { name: Service.name, schema: ServiceSchema },
      { name: ServiceUsers.name, schema: ServiceUsersSchema },
      { name: Slots.name, schema: SlotsSchema },
      { name: BookingLog.name, schema: BookingLogSchema },
    ]),
    CollectionModule,
  ],
  controllers: [BookingsController],
  providers: [
    BookingsService,
    UniqueCodeGenerator,
    DropdownConverterService,
    EmailTemplateService,
    EmailService,
  ],
  exports: [BookingsService],
})
export class BookingManagementModule {}
