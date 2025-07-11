import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  PaymentInvoices,
  PaymentInvoicesDocument,
} from 'src/schemas/payment-invoices.schema';
import { Payment, PaymentDocument } from 'src/schemas/payment.schema';
import { DropdownConverterService } from 'src/shared/dropdown-converter.service';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UniqueCodeStructure } from 'src/shared/interfaces/unique-code.structure';
import * as moment from 'moment';
import { PaymentStatus } from 'src/config/enums/payment.enum';
import { UserType } from 'src/config/enums/user.enum';
import { PaginationStructure } from 'src/shared/interfaces/filter.structure';
import { PaginationService } from 'src/shared/table-pagination.service';

@Injectable()
export class PaymentService {
  constructor(
    @InjectModel(Payment.name)
    private readonly paymentModel: Model<PaymentDocument>,

    @InjectModel(PaymentInvoices.name)
    private readonly paymentInvoicesModel: Model<PaymentInvoicesDocument>,

    private readonly dropdownConverterService: DropdownConverterService,
    private readonly uniqueCodeGenetator: UniqueCodeGenerator,
    private readonly paginationService: PaginationService,
  ) {}

  //!--> add new payment to DB...............................................................|
  async createNewPayment(dto: CreatePaymentDto, userId: string) {
    let { invoiceList, ...headerValues } = dto;

    const uniqueCodeObject: UniqueCodeStructure = {
      dataModel: this.paymentModel,
      prefix: 'TXN-',
      uniqueField: 'txnCode',
    };

    const uniqueCode =
      await this.uniqueCodeGenetator.create_newUniqueCode(uniqueCodeObject);

    // Final payment details with code
    const newPayment: Payment = {
      txnCode: uniqueCode.requestId,
      customerId: headerValues.customerId,
      bookingId: headerValues.bookingId,
      paymentDate: moment(new Date()).format('YYYY-MM-DD HH:mm:ss'),
      receivedAmount: 0,
      method: null,
      extref: null,
      status: PaymentStatus.CONFIRM,
      createdBy: userId,
    };

    const newData = new this.paymentModel(newPayment);
    const response = await newData.save();

    if (!response) {
      throw new BadRequestException('Cannot create this payment');
    }

    const documentLines = await Promise.all(
      invoiceList.map(async (item, index) => {
        // Final invoice item details
        const newPaymentInvoice: PaymentInvoices = {
          index: index,
          paymentId: response._id.toString(),
          invoiceId: item.invoiceId,
          invoiceItemId: item.invoiceItemId,
          bookingId: headerValues.bookingId,
          customerId: headerValues.customerId,
          serviceId: item.serviceId,
          slotId: item.slotId,
          paymentDate: moment(response.paymentDate).format(
            'YYYY-MM-DD HH:mm:ss',
          ),
          invoiceDue: item.invoiceDue,
          paidAmount: 0,
        };

        const paymentInvoice = new this.paymentInvoicesModel(newPaymentInvoice);
        const rowResponse = await paymentInvoice.save();
      }),
    );

    if (!documentLines) {
      throw new BadRequestException('Cannot create this Payment!');
    }

    return { message: 'Payment created successfully!', data: response };
  }

  async getAllPayments(filterOptions: any, userType: string, userId: string) {
    let { filter, paginationData } = filterOptions;

    let searchValue = filter.search;
    delete filter.search;

    let searchedFields = ['txnCode', 'paymentDate'];

    if (searchValue) {
      filter['$or'] = searchedFields.map((field) => ({
        [field]: { $regex: searchValue, $options: 'i' },
      }));
    }

    if (userType == UserType.CUSTOMER) {
      const cusFilter = { customerId: userId };
      filter = { ...filter, ...cusFilter };
    }
    const allRecords = await this.paymentModel
      .find(filter)
      .populate('customerId bookingId createdBy')
      .sort({ txnCode: -1 })
      .skip(paginationData.offset)
      .limit(paginationData.limit)
      .exec();

    // Now build the final array
    const payments = await Promise.all(
      allRecords.map(async (payment: any) => {
        const sumTotalPrice = await this.getSumofPayments(
          payment?._id.toString(),
        );

        return {
          id: payment?._id,
          txnCode: payment?.txnCode,
          customerId: payment?.customerId?._id,
          customerName: payment?.customerId?.name,
          bookingId: payment?.bookingId?._id,
          bookingCode: payment?.bookingId?.bookingCode,
          amount: sumTotalPrice?.invoiceDue,
          receivedAmount: payment?.receivedAmount,
          paymentDate: moment(payment.paymentDate).format('YYYY-MM-DD'),
          status: payment?.status,
        };
      }),
    );

    const tableViewer: PaginationStructure = {
      data: payments.filter((item) => item !== null),
      model: this.paymentModel,
      query: filter,
      currentPage: paginationData.page,
      dataLimit: paginationData.limit,
    };

    return await this.paginationService.render(tableViewer);
  }

  async getPaymentDetails(id: string): Promise<any> {
    const paymentRecord = await this.paymentModel
      .findOne({ _id: id })
      .populate('customerId bookingId createdBy')
      .exec();

    if (!paymentRecord) {
      throw new ConflictException('Payment not found');
    }

    const sumTotalPrice = await this.getSumofPayments(
      paymentRecord?._id.toString(),
    );

    const payment = paymentRecord.toObject() as any;
    payment.dueAmount = sumTotalPrice?.invoiceDue;

    const paymentInvoices = await this.paymentInvoicesModel
      .find({ paymentId: id })
      .populate('invoiceId serviceId bookingId slotId')
      .exec();

    return { payment, paymentInvoices };
  }

  async updatePaymentStatus(
    id: string,
    status: string,
    userId: string,
    data: any,
  ) {
    const payment = await this.paymentModel.findOne({ _id: id }).exec();

    if (!payment) {
      throw new BadRequestException('Payment not found');
    }

    if (payment.status == status) {
      throw new BadRequestException('Payment is already updated!');
    }

    const sumTotalPrice = await this.getSumofPayments(payment?._id.toString());

    if (status == PaymentStatus.RECEIVED) {
      if (data.amount < sumTotalPrice.invoiceDue) {
        throw new BadRequestException(
          'Cannot Proceed! Settle amount is less than payment due!',
        );
      }
    }

    this.dependencyStatusError(status, payment.status);

    const changer = await this.paymentModel.updateOne(
      { _id: id },
      { $set: { status: status } },
    );

    if (status == PaymentStatus.RECEIVED) {
      const changer = await this.paymentModel.updateOne(
        { _id: id },
        {
          $set: {
            method: data.method,
            extref: data.extref,
            receivedAmount: data.receivedAmount,
          },
        },
      );

      const paymentInvoices = await this.paymentInvoicesModel
        .find({ paymentId: id })
        .exec();

      const documentLines = await Promise.all(
        paymentInvoices.map(async (item) => {
          const ivoicechanger = await this.paymentInvoicesModel.updateOne(
            { _id: item._id },
            {
              $set: {
                paidAmount: item.invoiceDue,
              },
            },
          );
        }),
      );
    }

    return {
      message: 'Payment status updated successfully!',
    };
  }

  dependencyStatusError(status: string, payment_status: any) {
    if (
      status == PaymentStatus.RECEIVED &&
      [
        PaymentStatus.CANCEL,
        PaymentStatus.RECEIVED,
        PaymentStatus.PENDING,
      ].includes(payment_status)
    ) {
      throw new BadRequestException('Payment cannot be updated!');
    }
  }

  async getSumofPayments(id: string): Promise<any> {
    const sumTotalPrice = await this.paymentInvoicesModel.aggregate([
      {
        $match: {
          paymentId: id.toString(),
        },
      },
      {
        $group: {
          _id: null,
          invoiceDue: { $sum: '$invoiceDue' },
          paidAmount: { $sum: '$paidAmount' },
        },
      },
    ]);

    return {
      invoiceDue: sumTotalPrice[0].invoiceDue || 0,
      paidAmount: sumTotalPrice[0].paidAmount || 0,
    };
  }
}
