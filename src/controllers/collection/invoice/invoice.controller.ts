import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { Access } from 'src/config/decorators/role.decorator';
import { UserAccess } from 'src/config/enums/user.enum';
import { InvoiceService } from './invoice.service';
import { GetUser } from 'src/config/decorators/user.decorator';
import { PaginationFilter } from 'src/config/decorators/pagination.decorator';
import { PaginationSearchParams } from 'src/shared/interfaces/filter.structure';

@Controller('invoice')
export class InvoiceController {
  constructor(private invoiceService: InvoiceService) {}

  //!--> Get all invoices...................................................................|
  @Access([UserAccess.ADMIN, UserAccess.CUSTOMER])
  @Post(':userType')
  async getAllInvoices(
    @PaginationFilter() pagination: PaginationSearchParams,
    @Param('userType') userType: string,
    @GetUser() userId: string,
    @Body() filter: any,
  ) {
    const filterOptions = {
      filter: filter,
      paginationData: pagination.paginationData,
    };

    return await this.invoiceService.getAllInvoices(
      filterOptions,
      userType,
      userId,
    );
  }

  @Get(':id/details')
  async getInvoice(@Param('id') id: string) {
    return await this.invoiceService.getInvoiceDetails(id);
  }

  @Post(':id/invoice-status')
  async updateInvoiceStatus(
    @Param('id') id: string,
    @GetUser() userId: string,
    @Body() data: any,
  ) {
    return await this.invoiceService.updateInvoiceStatus(
      id,
      data.status,
      userId,
    );
  }
}
