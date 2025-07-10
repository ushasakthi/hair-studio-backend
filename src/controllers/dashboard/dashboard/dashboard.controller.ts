import { Controller, Get, Post } from '@nestjs/common';
import { GetUser } from 'src/config/decorators/user.decorator';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('counters')
  async getDashboardCounters(@GetUser() userId: string) {
    return this.dashboardService.getDashboardCounters(userId);
  }

  @Get('booking-by-status')
  async getBookingByStatus(@GetUser() userId: string) {
    return this.dashboardService.getBookingByStatus(userId);
  }

  @Get('booking-by-staff')
  async getStaffBookingGraph(@GetUser() userId: string) {
    return this.dashboardService.getStaffBookingGraph(userId);
  }
}
