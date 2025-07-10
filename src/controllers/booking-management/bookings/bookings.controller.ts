import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { Access } from 'src/config/decorators/role.decorator';
import { GetUser } from 'src/config/decorators/user.decorator';
import { UserAccess } from 'src/config/enums/user.enum';
import { FilterAvailableSlotsDto } from './dto/filter-available-slots.dto';
import { RescheduleBookingDto } from './dto/reschedule-booking.dto';

@Controller('bookings')
export class BookingsController {
  constructor(private bookingService: BookingsService) {}

  //!--> Create new service.................................................................................|
  @Access([UserAccess.ADMIN, UserAccess.CUSTOMER])
  @Post('')
  async createNewBooking(
    @Body() dto: CreateBookingDto,
    @GetUser() userId: string,
  ) {
    return await this.bookingService.createBooking(dto, userId);
  }

  @Get('slots')
  async getAllSlots() {
    return await this.bookingService.getAllSlotsDropdown();
  }

  @Post('available-slots')
  async getAvailableSlots(@Body() dto: FilterAvailableSlotsDto) {
    return await this.bookingService.getAvailableSlots(dto);
  }

  @Get(':userType/calendar-events')
  async getCalendarEvents(
    @Param('userType') userType: string,
    @GetUser() userId: string,
  ) {
    return await this.bookingService.getCalendarEvents(userType, userId);
  }

  @Get(':userType/:date/bookings')
  async getDateWiseBooking(
    @Param('userType') userType: string,
    @Param('date') date: string,
    @GetUser() userId: string,
  ) {
    return await this.bookingService.getDateWiseBooking(userType, date, userId);
  }

  @Get(':id/details')
  async getBooking(@Param('id') id: string) {
    return await this.bookingService.getBookingDetails(id);
  }

  @Put(':id/:status/change-status')
  async updateBookingStatus(
    @Param('id') id: string,
    @Param('status') status: string,
    @GetUser() userId: string,
  ) {
    return await this.bookingService.updateBookingStatus(id, status, userId);
  }

  //!-->Reschedule booking.................................................................................|
  @Access([UserAccess.ADMIN])
  @Post('rechedule')
  async rescheduleBooking(
    @Body() dto: RescheduleBookingDto,
    @GetUser() userId: string,
  ) {
    return await this.bookingService.rescheduleBooking(dto, userId);
  }

  @Get(':id/customer-bookings')
  async customerBookings(@Param('id') id: string) {
    return await this.bookingService.customerBookings(id);
  }

  @Get(':id/staff-bookings')
  async staffBookings(@Param('id') id: string) {
    return await this.bookingService.staffBookings(id);
  }
}
