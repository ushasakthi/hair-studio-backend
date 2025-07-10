import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as moment from 'moment';
import { Model } from 'mongoose';
import { PaymentStatus } from 'src/config/enums/payment.enum';
import {
  BookingSlots,
  BookingSlotsDocument,
} from 'src/schemas/booking-slots.schema';
import { Booking, BookingDocument } from 'src/schemas/booking.schema';
import { Invoice, InvoiceDocument } from 'src/schemas/invoice.schema';
import {
  PaymentInvoices,
  PaymentInvoicesDocument,
} from 'src/schemas/payment-invoices.schema';
import { Payment, PaymentDocument } from 'src/schemas/payment.schema';
import { Service, ServiceDocument } from 'src/schemas/service.schema';
import { User, UserDocument } from 'src/schemas/user.schema';

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Booking.name)
    private readonly bookingModel: Model<BookingDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(Service.name)
    private readonly serviceModel: Model<ServiceDocument>,

    @InjectModel(Invoice.name)
    private readonly invoiceModel: Model<InvoiceDocument>,

    @InjectModel(BookingSlots.name)
    private readonly bookingSlotsModel: Model<BookingSlotsDocument>,

    @InjectModel(PaymentInvoices.name)
    private readonly paymentInvoicesModel: Model<PaymentInvoicesDocument>,

    @InjectModel(Payment.name)
    private readonly paymentModel: Model<PaymentDocument>,
  ) {}

  async paymentCollectionReport(filters: any) {
    let reportFilter: any = {};

    if (filters.startDate && filters.endDate) {
      reportFilter.paymentDate = {
        $gte: moment(filters.startDate).startOf('day').format('YYYY-MM-DD'),
        $lte: moment(filters.endDate).endOf('day').format('YYYY-MM-DD'),
      };
    }
    const paymentInvoices = await this.paymentInvoicesModel
      .find(reportFilter)
      .populate('paymentId invoiceId serviceId bookingId slotId')
      .exec();

    // Now build the final array
    const formattedReport = await Promise.all(
      paymentInvoices.map(async (payment: any) => {
        const paymentRecord = await this.paymentModel
          .findOne({ _id: payment?.paymentId?._id })
          .populate('customerId')
          .exec();

        return {
          id: payment?.paymentId?._id,
          txnCode: payment?.paymentId?.txnCode,
          invoiceCode: payment?.invoiceId?.invCode,
          customerId: (paymentRecord?.customerId as any)?._id,
          customerName: (paymentRecord?.customerId as any)?.name,
          bookingId: payment?.bookingId?._id,
          bookingCode: payment?.bookingId?.bookingCode,
          serviceName: payment?.serviceId?.serviceName,
          invoiceDue: payment?.invoiceDue,
          paidAmount: payment?.paidAmount,
          paymentDate: moment(payment.paymentDate).format('YYYY-MM-DD'),
          status: payment?.paymentId?.status,
        };
      }),
    );

    const sumTotalPrice = await this.paymentInvoicesModel.aggregate([
      {
        $addFields: {
          paymentObjectId: { $toObjectId: '$paymentId' },
        },
      },

      {
        $lookup: {
          from: 'payments',
          localField: 'paymentObjectId',
          foreignField: '_id',
          as: 'payments',
        },
      },
      {
        $unwind: '$payments',
      },

      {
        $match: {
          'payments.paymentDate': {
            $gte: moment(filters.startDate).startOf('day').format('YYYY-MM-DD'),
            $lte: moment(filters.endDate).endOf('day').format('YYYY-MM-DD'),
          },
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
      formattedReport: formattedReport.filter((item) => item !== null),
      invoiceDue: sumTotalPrice[0]?.invoiceDue,
      paidAmount: sumTotalPrice[0]?.paidAmount,
    };
  }

  async paymentCollectionGraph(filters: any) {
    let reportFilter: any = {};

    if (filters.startDate && filters.endDate) {
      reportFilter.paymentDate = {
        $gte: moment(filters.startDate).startOf('day').format('YYYY-MM-DD'),
        $lte: moment(filters.endDate).endOf('day').format('YYYY-MM-DD'),
      };
    }

    const aggregationPipeline = [
      {
        $addFields: {
          serviceObjectId: { $toObjectId: '$serviceId' },
          paymentObjectId: { $toObjectId: '$paymentId' },
        },
      },
      {
        $lookup: {
          from: 'services',
          localField: 'serviceObjectId',
          foreignField: '_id',
          as: 'services',
        },
      },
      {
        $unwind: '$services',
      },
      {
        $lookup: {
          from: 'payments',
          localField: 'paymentObjectId',
          foreignField: '_id',
          as: 'payments',
        },
      },
      {
        $unwind: '$payments',
      },
      {
        $match: {
          'payments.paymentDate': {
            $gte: moment(filters.startDate).startOf('day').format('YYYY-MM-DD'),
            $lte: moment(filters.endDate).endOf('day').format('YYYY-MM-DD'),
          },
          'payments.status': {
            $in: [PaymentStatus.RECEIVED],
          },
        },
      },
      {
        $group: {
          _id: '$serviceId',
          totalPaidAmount: { $sum: '$paidAmount' },
          serviceName: { $first: '$services.serviceName' },
          serviceId: { $first: '$services._id' }, // Optional, for clarity in projection
        },
      },
      {
        $project: {
          _id: 0,
          serviceId: 1,
          serviceName: 1,
          totalPaidAmount: 1,
        },
      },
    ];

    const result =
      await this.paymentInvoicesModel.aggregate(aggregationPipeline);

    return { result };
  }

  async bookingSummaryReport(filters: any) {
    let reportFilter: any = {};

    if (filters.startDate && filters.endDate) {
      reportFilter.bookingDate = {
        $gte: moment(filters.startDate).startOf('day').format('YYYY-MM-DD'),
        $lte: moment(filters.endDate).endOf('day').format('YYYY-MM-DD'),
      };
    }
    const bookingSlots = await this.bookingSlotsModel
      .find(reportFilter)
      .populate('customerId serviceId bookingId slotId staffId')
      .exec();

    // Now build the final array
    const formattedReport = await Promise.all(
      bookingSlots.map(async (slots: any) => {
        return {
          id: slots?.bookingId?._id,
          bookingCode: slots?.bookingId?.bookingCode,
          customerId: slots?.customerId?._id,
          customerName: slots?.customerId?.name,
          serviceName: slots?.serviceId?.serviceName,
          staffName: slots?.staffId?.name,
          slotFrom: slots?.slotFrom,
          slotTo: slots?.slotTo,
          bookingDate: moment(slots.bookingDate).format('YYYY-MM-DD'),
          status: slots?.bookingId?.status,
        };
      }),
    );

    return {
      formattedReport: formattedReport.filter((item) => item !== null),
    };
  }

  async bookingSummayGraph(filters: any) {
    const aggregationPipeline = [
      {
        $match: {
          bookingDate: {
            $gte: moment(filters.startDate).startOf('day').format('YYYY-MM-DD'),
            $lte: moment(filters.endDate).endOf('day').format('YYYY-MM-DD'),
          },
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: '$_id',
          count: 1,
        },
      },
    ];

    const result = await this.bookingModel.aggregate(aggregationPipeline);

    return { result };
  }
}
