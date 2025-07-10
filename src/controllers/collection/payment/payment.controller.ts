import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { Access } from 'src/config/decorators/role.decorator';
import { GetUser } from 'src/config/decorators/user.decorator';
import { UserAccess } from 'src/config/enums/user.enum';

@Controller('payment')
export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  //!--> Get all payments...................................................................|
  @Access([UserAccess.ADMIN, UserAccess.CUSTOMER])
  @Get(':userType')
  async getAllPayments(
    @Param('userType') userType: string,
    @GetUser() userId: string,
  ) {
    return await this.paymentService.getAllPayments(userType, userId);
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
