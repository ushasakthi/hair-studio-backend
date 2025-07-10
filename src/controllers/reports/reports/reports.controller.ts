import { Body, Controller, Get, Post } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { GetUser } from 'src/config/decorators/user.decorator';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post('payment-collection')
  async paymentCollectionReport(@Body() filters: any) {
    return this.reportsService.paymentCollectionReport(filters);
  }

  @Post('payment-collection-graph')
  async paymentCollectionGraph(@Body() filters: any) {
    return this.reportsService.paymentCollectionGraph(filters);
  }

  @Post('booking-summary')
  async bookingSummaryReport(@Body() filters: any) {
    return this.reportsService.bookingSummaryReport(filters);
  }

  @Post('booking-summary-graph')
  async bookingSummayGraph(@Body() filters: any) {
    return this.reportsService.bookingSummayGraph(filters);
  }
}
