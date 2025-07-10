import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { response } from 'express';
import * as moment from 'moment';
import { Model } from 'mongoose';
import { BookingStatus } from 'src/config/enums/booking.enum';
import { InvoiceStatus } from 'src/config/enums/invoice.enum';
import { UserType } from 'src/config/enums/user.enum';
import {
  BookingSlots,
  BookingSlotsDocument,
} from 'src/schemas/booking-slots.schema';
import { Booking, BookingDocument } from 'src/schemas/booking.schema';
import {
  InvoiceItems,
  InvoiceItemsDocument,
} from 'src/schemas/invoice-items.schema';
import { Invoice, InvoiceDocument } from 'src/schemas/invoice.schema';
import { Service, ServiceDocument } from 'src/schemas/service.schema';
import { User, UserDocument } from 'src/schemas/user.schema';

@Injectable()
export class DashboardService {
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
  ) {}

  async getDashboardCounters(userId: string) {
    const startDate = moment().startOf('week').format('YYYY-MM-DD');
    const endDate = moment().endOf('week').format('YYYY-MM-DD');

    const startIsoDate = moment().startOf('week').toDate();
    const endIsoDate = moment().endOf('week').toDate();

    const startInvDate = moment().startOf('week').format('YYYY-MM-DD HH:mm:ss');
    const endInvDate = moment().endOf('week').format('YYYY-MM-DD HH:mm:ss');

    const totalConfirmBookings = await this.bookingModel.countDocuments({
      status: {
        $in: [
          BookingStatus.CONFIRM,
          BookingStatus.ACTIVE,
          BookingStatus.COMPLETE,
        ],
      },
      bookingDate: {
        $gte: startDate,
        $lte: endDate,
      },
    });

    const completedBookings = await this.bookingModel.countDocuments({
      status: BookingStatus.COMPLETE,
      bookingDate: {
        $gte: startDate,
        $lte: endDate,
      },
    });

    const customersCount = await this.userModel.countDocuments({
      userType: UserType.CUSTOMER,
      status: true,
      createdAt: {
        $gte: startIsoDate,
        $lte: endIsoDate,
      },
    });

    const salesTotal = await this.invoiceModel.aggregate([
      {
        $match: {
          invDate: {
            $gte: startInvDate,
            $lte: endInvDate,
          },
          status: InvoiceStatus.FINALIZED,
        },
      },
      {
        $group: {
          _id: null,
          grandTotal: { $sum: '$grandTotal' },
        },
      },
    ]);

    return {
      totalConfirmBookings,
      customersCount,
      completedBookings,
      salesTotal: salesTotal[0].grandTotal,
    };
  }

  async getBookingByStatus(userId: string) {
    let confirmed = [];
    let cancelled = [];
    let completed = [];

    const year = moment().year();

    for (let i = 0; i < 12; i++) {
      const startDate = moment([year, i]).startOf('month').format('YYYY-MM-DD');
      const endDate = moment([year, i]).endOf('month').format('YYYY-MM-DD');

      const confirmedBookings = await this.bookingModel.countDocuments({
        status: BookingStatus.CONFIRM,
        bookingDate: {
          $gte: startDate,
          $lte: endDate,
        },
      });

      confirmed.push(confirmedBookings);

      const cancelledBookings = await this.bookingModel.countDocuments({
        status: BookingStatus.CANCEL,
        bookingDate: {
          $gte: startDate,
          $lte: endDate,
        },
      });

      cancelled.push(cancelledBookings);

      const completedBookings = await this.bookingModel.countDocuments({
        status: BookingStatus.COMPLETE,
        bookingDate: {
          $gte: startDate,
          $lte: endDate,
        },
      });

      completed.push(completedBookings);
    }

    return { confirmed, cancelled, completed };
  }

  async getStaffBookingGraph(userId: string) {
    const loggedUser = await this.userModel.findOne({ _id: userId }).exec();

    let customerFilter = {};
    let staffFilter = {};

    if (loggedUser.userType == UserType.CUSTOMER) {
      const cusFilter = { customerId: userId };
      customerFilter = { ...customerFilter, ...cusFilter };
    }

    if (loggedUser.userType == UserType.HAIR_DRESSER) {
      const staffIdFilter = { staffId: userId };
      staffFilter = { ...staffFilter, ...staffIdFilter };
    }

    const weekDays = [];
    const weekBookings = [];

    const startOfWeek = moment().startOf('week');

    for (let i = 0; i < 7; i++) {
      const day = moment(startOfWeek).add(i, 'days');

      const startDate = day.clone().startOf('day').format('YYYY-MM-DD');
      const endDate = day.clone().endOf('day').format('YYYY-MM-DD');

      const aggregationPipeline = [
        {
          $addFields: {
            bookingObjectId: { $toObjectId: '$bookingId' },
          },
        },
        {
          $lookup: {
            from: 'bookings',
            localField: 'bookingObjectId',
            foreignField: '_id',
            as: 'bookings',
          },
        },
        {
          $unwind: '$bookings',
        },

        {
          $match: {
            'bookings.bookingDate': { $gte: startDate, $lte: endDate },
            'bookings.status': {
              $in: [
                BookingStatus.CONFIRM,
                BookingStatus.ACTIVE,
                BookingStatus.COMPLETE,
              ],
            },
            ...customerFilter,
          },
        },
        {
          $facet: {
            details: [{ $match: { ...staffFilter } }],
            bookingCount: [
              {
                $group: {
                  _id: null,
                  count: { $sum: 1 },
                },
              },
            ],
          },
        },
      ];

      const staffBookings = await this.bookingSlotsModel
        .aggregate(aggregationPipeline)
        .exec();

      weekDays.push(startDate);
      weekBookings.push(staffBookings[0]?.bookingCount[0]?.count || 0);
    }

    return { weekDays, weekBookings };
  }
}
