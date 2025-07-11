import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  InvoiceItems,
  InvoiceItemsDocument,
} from 'src/schemas/invoice-items.schema';
import { Invoice, InvoiceDocument } from 'src/schemas/invoice.schema';
import { DropdownConverterService } from 'src/shared/dropdown-converter.service';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UniqueCodeStructure } from 'src/shared/interfaces/unique-code.structure';
import * as moment from 'moment';
import { InvoiceStatus } from 'src/config/enums/invoice.enum';
import { UserType } from 'src/config/enums/user.enum';
import { PaymentService } from '../payment/payment.service';
import { CreatePaymentDto } from '../payment/dto/create-payment.dto';
import { Booking, BookingDocument } from 'src/schemas/booking.schema';
import { PaginationService } from 'src/shared/table-pagination.service';
import { PaginationStructure } from 'src/shared/interfaces/filter.structure';

@Injectable()
export class InvoiceService {
  constructor(
    @InjectModel(Invoice.name)
    private readonly invoiceModel: Model<InvoiceDocument>,

    @InjectModel(InvoiceItems.name)
    private readonly invoiceItemsModel: Model<InvoiceItemsDocument>,

    @InjectModel(Booking.name)
    private readonly bookingModel: Model<BookingDocument>,

    private readonly paymentService: PaymentService,
    private readonly dropdownConverterService: DropdownConverterService,
    private readonly uniqueCodeGenetator: UniqueCodeGenerator,
    private readonly paginationService: PaginationService,
  ) {}

  //!--> add new invoice to DB...............................................................|
  async createNewInvoice(dto: CreateInvoiceDto, userId: string) {
    let { itemList, ...headerValues } = dto;

    const uniqueCodeObject: UniqueCodeStructure = {
      dataModel: this.invoiceModel,
      prefix: 'INV-',
      uniqueField: 'invCode',
    };

    const uniqueCode =
      await this.uniqueCodeGenetator.create_newUniqueCode(uniqueCodeObject);

    // Final invoice details with code
    const newInvoice: Invoice = {
      invCode: uniqueCode.requestId,
      customerId: headerValues.customerId,
      bookingId: headerValues.bookingId,
      invDate: moment(new Date()).format('YYYY-MM-DD HH:mm:ss'),
      totalPrice: 0,
      discount: 0,
      grandTotal: 0,
      paidAmount: 0,
      status: InvoiceStatus.CONFIRM,
      createdBy: userId,
      paymentId: null,
    };

    const newData = new this.invoiceModel(newInvoice);
    const response = await newData.save();

    if (!response) {
      throw new BadRequestException('Cannot create this invoice');
    }

    const documentLines = await Promise.all(
      itemList.map(async (item, index) => {
        // Final invoice item details
        const newInvoiceItem: InvoiceItems = {
          index: index,
          invoiceId: response._id.toString(),
          bookingId: headerValues.bookingId,
          customerId: headerValues.customerId,
          serviceId: item.serviceId,
          slotId: item.slotId,
          invDate: moment(response.invDate).format('YYYY-MM-DD HH:mm:ss'),
          price: item.price,
          discount: item.discount,
          finalPrice: item.price - item.discount,
        };

        const invoiceItem = new this.invoiceItemsModel(newInvoiceItem);
        const rowResponse = await invoiceItem.save();
      }),
    );

    if (!documentLines) {
      throw new BadRequestException('Cannot create this Invoice!');
    }

    const sumTotalPrice = await this.invoiceItemsModel.aggregate([
      {
        $match: {
          invoiceId: response._id.toString(),
        },
      },
      {
        $group: {
          _id: null,
          totalPrice: { $sum: '$price' },
          discount: { $sum: '$discount' },
          grandTotal: { $sum: '$finalPrice' },
        },
      },
    ]);

    const changer = await this.invoiceModel.updateOne(
      { _id: response._id.toString() },
      {
        $set: {
          totalPrice: sumTotalPrice[0].totalPrice,
          discount: sumTotalPrice[0].discount,
          grandTotal: sumTotalPrice[0].grandTotal,
        },
      },
    );

    return { message: 'Invoice created successfully!', data: response };
  }

  async getAllInvoices(filterOptions: any, userType: string, userId: string) {
    let { filter, paginationData } = filterOptions;

    let searchValue = filter.search;
    delete filter.search;

    let searchedFields = ['invCode', 'invDate'];

    if (searchValue) {
      filter['$or'] = searchedFields.map((field) => ({
        [field]: { $regex: searchValue, $options: 'i' },
      }));
    }

    if (userType == UserType.CUSTOMER) {
      const cusFilter = { customerId: userId };
      filter = { ...filter, ...cusFilter };
    }
    const allRecords = await this.invoiceModel
      .find(filter)
      .populate('customerId bookingId createdBy')
      .sort({ invCode: -1 })
      .skip(paginationData.offset)
      .limit(paginationData.limit)
      .exec();

    // Now build the final array
    const invoices = allRecords.map((invoice: any) => {
      return {
        id: invoice?._id,
        invCode: invoice?.invCode,
        customerId: invoice?.customerId?._id,
        customerName: invoice?.customerId?.name,
        bookingId: invoice?.bookingId?._id,
        bookingCode: invoice?.bookingId?.bookingCode,
        grandTotal: invoice?.grandTotal,
        invDate: moment(invoice.invDate).format('YYYY-MM-DD'),
        status: invoice?.status,
      };
    });

    const tableViewer: PaginationStructure = {
      data: invoices.filter((item) => item !== null),
      model: this.invoiceModel,
      query: filter,
      currentPage: paginationData.page,
      dataLimit: paginationData.limit,
    };

    return await this.paginationService.render(tableViewer);
  }

  async getInvoiceDetails(id: string) {
    const invoice = await this.invoiceModel
      .findOne({ _id: id })
      .populate('customerId bookingId createdBy paymentId')
      .exec();

    if (!invoice) {
      throw new ConflictException('Invoice not found');
    }

    const invoiceItems = await this.invoiceItemsModel
      .find({ invoiceId: id })
      .populate('serviceId bookingId slotId')
      .exec();

    return { invoice, invoiceItems };
  }

  async updateInvoiceStatus(id: string, status: string, userId: string) {
    const invoice = await this.invoiceModel.findOne({ _id: id }).exec();
    if (!invoice) {
      throw new BadRequestException('Invoice not found');
    }

    if (invoice.status == status) {
      throw new BadRequestException('Invoice is already updated!');
    }

    this.dependencyStatusError(status, invoice.status);

    const changer = await this.invoiceModel.updateOne(
      { _id: id },
      { $set: { status: status } },
    );

    if (status == InvoiceStatus.FINALIZED) {
      const invoiceItems = await this.invoiceItemsModel
        .find({ invoiceId: invoice._id })
        .exec();

      const paymentDto: CreatePaymentDto = {
        customerId: invoice.customerId as string,
        bookingId: invoice.bookingId as string,
        invoiceList: invoiceItems.map((inv: any) => {
          return {
            invoiceId: inv?.invoiceId,
            invoiceItemId: inv?._id.toString(),
            serviceId: inv?.serviceId,
            slotId: inv?.slotId,
            invoiceDue: inv?.finalPrice,
          };
        }),
      };

      const payment = await this.paymentService.createNewPayment(
        paymentDto,
        userId,
      );

      const paymentchanger = await this.invoiceModel.updateOne(
        { _id: id },
        { $set: { paymentId: payment.data._id.toString() } },
      );

      const bookingchanger = await this.bookingModel.updateOne(
        { _id: id },
        { $set: { paymentId: payment.data._id.toString() } },
      );
    }

    // // Final invoice log details
    // const newInvoiceLog: InvoiceLog = {
    //   invoiceId: id,
    //   fromStatus: invoice.status,
    //   toStatus: status,
    //   remarks: `Invoice ${invoice.invCode} has updated to ${status} status On ${moment(new Date()).format('YYYY-MM-DD')}`,
    //   createdBy: userId,
    // };

    // const newData = new this.invoiceLogModel(newInvoiceLog);
    // const response = await newData.save();

    return {
      message: 'Invoice status updated successfully!',
    };
  }

  dependencyStatusError(status: string, invoice_status: any) {
    if (
      status == InvoiceStatus.FINALIZED &&
      [
        InvoiceStatus.CANCEL,
        InvoiceStatus.FINALIZED,
        InvoiceStatus.PENDING,
      ].includes(invoice_status)
    ) {
      throw new BadRequestException('Invoice cannot be updated!');
    }
  }
}
