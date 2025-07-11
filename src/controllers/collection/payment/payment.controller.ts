import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { Access } from 'src/config/decorators/role.decorator';
import { GetUser } from 'src/config/decorators/user.decorator';
import { UserAccess } from 'src/config/enums/user.enum';
import { PaginationFilter } from 'src/config/decorators/pagination.decorator';
import { PaginationSearchParams } from 'src/shared/interfaces/filter.structure';

@Controller('payment')
export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  //!--> Get all payments...................................................................|
  @Access([UserAccess.ADMIN, UserAccess.CUSTOMER])
  @Post(':userType')
  async getAllPayments(
    @PaginationFilter() pagination: PaginationSearchParams,
    @Param('userType') userType: string,
    @GetUser() userId: string,
    @Body() filter: any,
  ) {
    const filterOptions = {
      filter: filter,
      paginationData: pagination.paginationData,
    };

    return await this.paymentService.getAllPayments(
      filterOptions,
      userType,
      userId,
    );
  }

  @Get(':id/details')
  async getPayment(@Param('id') id: string) {
    return await this.paymentService.getPaymentDetails(id);
  }

  @Put(':id/:status/change-status')
  async updatePaymentStatus(
    @Param('id') id: string,
    @Param('status') status: string,
    @GetUser() userId: string,
    @Body() data: any,
  ) {
    return await this.paymentService.updatePaymentStatus(
      id,
      status,
      userId,
      data,
    );
  }
}
