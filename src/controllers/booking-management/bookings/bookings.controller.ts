import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { Access } from 'src/config/decorators/role.decorator';
import { GetUser } from 'src/config/decorators/user.decorator';
import { UserAccess } from 'src/config/enums/user.enum';
import { FilterAvailableSlotsDto } from './dto/filter-available-slots.dto';

@Controller('bookings')
export class BookingsController {
  constructor(private bookingService: BookingsService) {}

  //!--> Create new service.................................................................................|
  @Access([UserAccess.ADMIN])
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

  @Get('calendar-events')
  async getCalendarEvents() {
    return await this.bookingService.getCalendarEvents();
  }

  @Get(':date/bookings')
  async getDateWiseBooking(@Param('date') date: string) {
    return await this.bookingService.getDateWiseBooking(date);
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
}
