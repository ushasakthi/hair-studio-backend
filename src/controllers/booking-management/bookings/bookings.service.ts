import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Booking, BookingDocument } from 'src/schemas/booking.schema';
import { DropdownConverterService } from 'src/shared/dropdown-converter.service';
import { UniqueCodeGenerator } from 'src/shared/unique-code.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { User, UserDocument } from 'src/schemas/user.schema';
import { EmailStructure } from 'src/shared/interfaces/email.structure';
import { UniqueCodeStructure } from 'src/shared/interfaces/unique-code.structure';
import { UserType } from 'src/config/enums/user.enum';
import { Service, ServiceDocument } from 'src/schemas/service.schema';
import {
  ServiceUsers,
  ServiceUsersDocument,
} from 'src/schemas/service-users.schema';
import {
  ServiceStatus,
  ServiceUserStatus,
} from 'src/config/enums/service.enum';
import { Slots, SlotsDocument } from 'src/schemas/slots.schema';
import { DropdownStructure } from 'src/shared/interfaces/dropdown.structure';
import { BookingStatus, SlotStatus } from 'src/config/enums/booking.enum';
import {
  BookingSlots,
  BookingSlotsDocument,
} from 'src/schemas/booking-slots.schema';
import { FilterAvailableSlotsDto } from './dto/filter-available-slots.dto';
import * as moment from 'moment';
import { title } from 'process';
import { BookingLog, BookingLogDocument } from 'src/schemas/booking-log.schema';
import { RescheduleBookingDto } from './dto/reschedule-booking.dto';
import { InvoiceService } from 'src/controllers/collection/invoice/invoice.service';
import { CreateInvoiceDto } from 'src/controllers/collection/invoice/dto/create-invoice.dto';
import { EmailService } from 'src/shared/email-sender.service';
import { EmailTemplateService } from 'src/templates/emails.template';
import * as cheerio from 'cheerio';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Booking.name)
    private readonly bookingModel: Model<BookingDocument>,

    @InjectModel(BookingSlots.name)
    private readonly bookingSlotsModel: Model<BookingSlotsDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(Service.name)
    private readonly serviceModel: Model<ServiceDocument>,

    @InjectModel(ServiceUsers.name)
    private readonly serviceUserModel: Model<ServiceUsersDocument>,

    @InjectModel(Slots.name)
    private readonly slotsModel: Model<SlotsDocument>,

    @InjectModel(BookingLog.name)
    private readonly bookingLogModel: Model<BookingLogDocument>,

    private readonly dropdownConverterService: DropdownConverterService,
    private readonly uniqueCodeGenetator: UniqueCodeGenerator,
    private readonly invoiceService: InvoiceService,
    private readonly emailTemplateService: EmailTemplateService,
    private emailSender: EmailService,
  ) {}

  //!--> Get all slots for dropdown....................................................|
  async getAllSlotsDropdown() {
    const slots = await this.slotsModel.find().exec();

    const definition: DropdownStructure = {
      id: 'id',
      name: 'slotFrom',
      suffix: 'slotTo',
      code: '',
      seperator: '-',
    };

    return await this.dropdownConverterService.reStructure(slots, definition);
  }

  //!--> Get available slots os staff for dropdown....................................................|
  async getAvailableSlots(dto: FilterAvailableSlotsDto) {
    const allSlots = await this.slotsModel.find().exec();

    const aggregationPipeline = [
      {
        $addFields: {
          slotObjectId: { $toObjectId: '$slotId' },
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
        $lookup: {
          from: 'slots',
          localField: 'slotObjectId',
          foreignField: '_id',
          as: 'slots',
        },
      },
      {
        $match: {
          'bookings.bookingDate': dto.selectedDate,
          'bookings.status': {
            $in: [BookingStatus.PENDING, BookingStatus.CONFIRM],
          },
        },
      },
      {
        $facet: {
          details: [
            { $match: { staffId: dto.staffId } }, // Staff-specific filtering here
            {
              $project: {
                _id: 1,
                slot: { $arrayElemAt: ['$slots._id', 0] },
                bookingCode: '$bookings.bookingCode',
              },
            },
          ],
          slotCounts: [
            {
              $group: {
                _id: '$slotObjectId',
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

    const detailsMap = new Set(
      staffBookings[0].details.map((d) => d.slot.toString()),
    );
    const highCountMap = new Map(
      staffBookings[0].slotCounts
        .filter((sc) => sc.count > 4)
        .map((sc) => [sc._id.toString(), true]),
    );

    const currentDate = moment(new Date()).format('YYYY-MM-DD');

    const currentTime = moment(new Date()).format('HH:mm');

    // Now build the final array
    const availableSlots = allSlots.map((slot) => ({
      id: slot._id.toString(),
      slotFrom: slot.slotFrom,
      slotTo: slot.slotTo,
      status:
        (moment(currentDate, 'YYYY-MM-DD').isSame(
          moment(dto.selectedDate, 'YYYY-MM-DD'),
        ) &&
          moment(slot.slotFrom, 'HH:mm').isBefore(
            moment(currentTime, 'HH:mm'),
          )) ||
        detailsMap.has(slot._id.toString()) ||
        highCountMap.has(slot._id.toString()),
    }));

    const definition: DropdownStructure = {
      id: 'id',
      name: 'slotFrom',
      suffix: 'slotTo',
      code: '',
      seperator: '-',
      status: 'status',
    };

    return await this.dropdownConverterService.reStructure(
      availableSlots,
      definition,
    );
  }

  //!--> add new booking to DB...............................................................|
  async createBooking(dto: CreateBookingDto, userId: string) {
    const existCustomer = await this.userModel.findOne({
      _id: dto.customerId,
      userType: UserType.CUSTOMER,
      status: true,
    });

    if (!existCustomer) {
      throw new ConflictException('Customer Not Found!');
    }

    const existService = await this.serviceModel.findOne({
      _id: dto.serviceId,
      status: ServiceStatus.ACTIVE,
    });

    if (!existService) {
      throw new ConflictException('Service is not active');
    }

    let serviceUserId = null;
    let staffId = null;

    if (dto.staffId) {
      const existServiceUser = await this.serviceUserModel.findOne({
        serviceId: existService._id.toString(),
        staffId: dto.staffId,
        status: ServiceUserStatus.ACTIVE,
      });

      if (!existServiceUser) {
        throw new ConflictException('Staff not assigned to service');
      }

      serviceUserId = existServiceUser._id.toString();
      staffId = existServiceUser.staffId;
    }

    const existSlot = await this.slotsModel.findOne({
      _id: dto.slotId,
    });

    if (!existSlot) {
      throw new ConflictException('Slot is not available');
    }

    const existBooking = await this.bookingSlotsModel.findOne({
      customerId: existCustomer._id.toString(),
      bookingDate: dto.bookingDate,
      serviceId: existService._id.toString(),
      status: SlotStatus.ACTIVE,
    });

    if (existBooking) {
      throw new ConflictException('Booking already made for another slot!');
    }

    const uniqueCodeObject: UniqueCodeStructure = {
      dataModel: this.bookingModel,
      prefix: 'B-',
      uniqueField: 'bookingCode',
    };

    const uniqueCode =
      await this.uniqueCodeGenetator.create_newUniqueCode(uniqueCodeObject);

    // Final booking details
    const newBooking: Booking = {
      bookingCode: uniqueCode.requestId,
      customerId: existCustomer._id.toString(),
      bookingDate: dto.bookingDate,
      status: BookingStatus.PENDING,
      totalPrice: 0,
      createdBy: userId,
      prevBookingId: null,
      rescheduleBookingId: null,
      invoiceId: null,
      paymentId: null,
    };

    const newData = new this.bookingModel(newBooking);
    const response = await newData.save();

    if (!response) {
      throw new BadRequestException('Cannot create this user');
    }

    // Final booking SLOT details
    const newBookingSlot: BookingSlots = {
      staffId: staffId,
      bookingId: response._id.toString(),
      serviceId: existService._id.toString(),
      customerId: existCustomer._id.toString(),
      serviceUserId: serviceUserId,
      slotId: existSlot._id.toString(),
      bookingDate: dto.bookingDate,
      slotFrom: existSlot.slotFrom,
      slotTo: existSlot.slotTo,
      servicePrice: existService.servicePrice,
      status: SlotStatus.ACTIVE,
    };

    const newSlotData = new this.bookingSlotsModel(newBookingSlot);
    const slotResponse = await newSlotData.save();

    if (!slotResponse) {
      throw new BadRequestException('Cannot create this user');
    }

    const sumTotalPrice = await this.bookingSlotsModel.aggregate([
      {
        $match: {
          bookingId: response._id.toString(),
        },
      },
      {
        $group: {
          _id: null,
          totalPrice: {
            $sum: '$servicePrice',
          },
        },
      },
    ]);

    const changer = await this.bookingModel.updateOne(
      { _id: response._id.toString() },
      { $set: { totalPrice: sumTotalPrice[0].totalPrice } },
    );

    const tempString =
      await this.emailTemplateService.notifyCustomerBookingCreation(
        existCustomer.name,
        existService.serviceName,
        response.bookingCode,
        newBookingSlot.slotFrom,
        newBookingSlot.slotTo,
        response.bookingDate,
      );

    const $ = cheerio.load(tempString);
    const modifiedHtml = $.html();

    const emailData: EmailStructure = {
      receiver: existCustomer.email,
      heading: `Your Booking Has Been Created`,
      template: modifiedHtml,
    };

    // Request to starting the mail service
    const mailStatus = await this.emailSender.sendEmail(emailData);

    if (!mailStatus) {
      throw new BadRequestException(
        'Sorry, Confirmation cannot be sent to this email!',
      );
    }

    return {
      message: 'Booking created successfully!',
      data: response,
      slot: slotResponse,
    };
  }

  //!--> get calendar events for add booking...............................................................|
  async getCalendarEvents(userType: string, userId: string) {
    const currentDate = moment(new Date()).startOf('day').format('YYYY-MM-DD');
    const endDate = moment(new Date()).endOf('month').format('YYYY-MM-DD');
    const currentTime = moment(new Date()).format('HH:mm');

    const bookings = await this.bookingSlotsModel
      .find({
        bookingDate: {
          $gte: currentDate,
          $lte: endDate,
        },
      })
      .populate('serviceId staffId bookingId')
      .sort({ slotId: 1 })
      .exec();

    // Now build the final array
    const events = await Promise.all(
      bookings.map(async (booking: any) => {
        if (
          booking.slotFrom < currentTime &&
          booking.bookingDate == currentDate
        ) {
          return null;
        }

        if (userType == UserType.ADMIN) {
          return {
            title: `${booking?.serviceId?.serviceName} with ${booking?.staffId?.name} at ${booking?.slotFrom}`,
            date: moment(booking.bookingDate).format('YYYY-MM-DD'),
          };
        } else if (
          userType == UserType.HAIR_DRESSER &&
          booking?.staffId?._id == userId
        ) {
          return {
            title: `${booking?.serviceId?.serviceName} with ${booking?.staffId?.name} at ${booking?.slotFrom}`,
            date: moment(booking.bookingDate).format('YYYY-MM-DD'),
          };
        } else if (
          userType == UserType.CUSTOMER &&
          booking?.customerId == userId
        ) {
          return {
            title: `${booking?.serviceId?.serviceName} with ${booking?.staffId?.name} at ${booking?.slotFrom}`,
            date: moment(booking.bookingDate).format('YYYY-MM-DD'),
          };
        }

        return null;
      }),
    );

    return events.filter((item) => item !== null);
  }

  async getDateWiseBooking(userType: string, date: string, userId: string) {
    const allRecords = await this.bookingSlotsModel
      .find({
        bookingDate: date,
      })
      .populate('serviceId staffId bookingId customerId')
      .sort({ slotId: 1 })
      .exec();

    // Now build the final array
    const bookings = await Promise.all(
      allRecords.map(async (booking: any) => {
        if (userType == UserType.ADMIN) {
          return {
            id: booking?.bookingId?._id,
            slotFromTime: booking?.slotFrom,
            slotToTime: booking?.slotTo,
            serviceName: booking?.serviceId?.serviceName,
            staffName: booking?.staffId?.name,
            clientName: booking?.customerId?.name,
            date: moment(booking.bookingDate).format('YYYY-MM-DD'),
            status: booking.bookingId?.status,
          };
        } else if (
          userType == UserType.HAIR_DRESSER &&
          booking?.staffId?._id == userId
        ) {
          return {
            id: booking?.bookingId?._id,
            slotFromTime: booking?.slotFrom,
            slotToTime: booking?.slotTo,
            serviceName: booking?.serviceId?.serviceName,
            staffName: booking?.staffId?.name,
            clientName: booking?.customerId?.name,
            date: moment(booking.bookingDate).format('YYYY-MM-DD'),
            status: booking.bookingId?.status,
          };
        } else if (
          userType == UserType.CUSTOMER &&
          booking?.customerId?._id == userId
        ) {
          return {
            id: booking?.bookingId?._id,
            slotFromTime: booking?.slotFrom,
            slotToTime: booking?.slotTo,
            serviceName: booking?.serviceId?.serviceName,
            staffName: booking?.staffId?.name,
            clientName: booking?.customerId?.name,
            date: moment(booking.bookingDate).format('YYYY-MM-DD'),
            status: booking.bookingId?.status,
          };
        }

        return null;
      }),
    );

    return bookings.filter((item) => item !== null);
  }

  async getBookingDetails(id: string) {
    const booking = await this.bookingModel
      .findOne({ _id: id })
      .populate(
        'customerId prevBookingId rescheduleBookingId invoiceId paymentId',
      )
      .exec();

    if (!booking) {
      throw new ConflictException('Appointment not found');
    }

    const bookingSlots = await this.bookingSlotsModel
      .find({ bookingId: id })
      .populate('staffId serviceId')
      .exec();

    const bookingLogs = await this.bookingLogModel
      .find({ bookingId: id })
      .populate('createdBy')
      .exec();

    return { booking, bookingSlots, bookingLogs };
  }

  async updateBookingStatus(id: string, status: string, userId: string) {
    const booking = await this.bookingModel.findOne({ _id: id }).exec();

    if (!booking) {
      throw new BadRequestException('Appointment not found');
    }

    if (booking.status == status) {
      throw new BadRequestException('Appointment is already updated!');
    }

    this.bookingDependencyStatusError(status, booking.status);

    const changer = await this.bookingModel.updateOne(
      { _id: id },
      { $set: { status: status } },
    );

    if (status == BookingStatus.CANCEL) {
      const changer2 = await this.bookingSlotsModel.updateOne(
        { bookingId: id },
        { $set: { status: SlotStatus.DISABLE } },
      );
    }

    if (status == BookingStatus.COMPLETE) {
      const bookingSlots = await this.bookingSlotsModel
        .find({ bookingId: booking._id })
        .exec();

      const invoiceDto: CreateInvoiceDto = {
        customerId: booking.customerId as string,
        bookingId: booking._id as string,
        itemList: bookingSlots.map((slot: any) => {
          return {
            serviceId: slot?.serviceId,
            slotId: slot?.slotId,
            price: slot?.servicePrice,
            discount: 0,
          };
        }),
      };

      const invoice = await this.invoiceService.createNewInvoice(
        invoiceDto,
        userId,
      );

      const invchanger = await this.bookingModel.updateOne(
        { _id: id },
        { $set: { invoiceId: invoice.data._id.toString() } },
      );
    }

    if (status == BookingStatus.CONFIRM) {
      const bookingSlots: any = await this.bookingSlotsModel
        .find({ bookingId: booking._id })
        .populate('customerId serviceId bookingId slotId staffId')
        .exec();

      const tempString =
        await this.emailTemplateService.bookingConfirmationNotification(
          bookingSlots[0].customerId.name,
          bookingSlots[0].serviceId.serviceName,
          booking.bookingCode,
          bookingSlots[0].slotFrom,
          bookingSlots[0].slotTo,
          booking.bookingDate,
        );

      const $ = cheerio.load(tempString);
      const modifiedHtml = $.html();

      const emailData: EmailStructure = {
        receiver: bookingSlots[0].customerId.email,
        heading: `Your Booking is Confirmed - ${bookingSlots[0].serviceId.serviceName}`,
        template: modifiedHtml,
      };

      // Request to starting the mail service
      const mailStatus = await this.emailSender.sendEmail(emailData);

      if (!mailStatus) {
        throw new BadRequestException(
          'Sorry, Confirmation cannot be sent to this email!',
        );
      }
    }

    if (status == BookingStatus.ACTIVE) {
      const bookingSlots: any = await this.bookingSlotsModel
        .find({ bookingId: booking._id })
        .populate('customerId serviceId bookingId slotId staffId')
        .exec();

      const tempString =
        await this.emailTemplateService.bookingActiveNotification(
          bookingSlots[0].staffId.name,
          bookingSlots[0].serviceId.serviceName,
          bookingSlots[0].customerId.name,
          booking.bookingCode,
          bookingSlots[0].slotFrom,
          bookingSlots[0].slotTo,
        );

      const $ = cheerio.load(tempString);
      const modifiedHtml = $.html();

      const emailData: EmailStructure = {
        receiver: bookingSlots[0].customerId.email,
        heading: `Assigned Booking is Now Active - ${bookingSlots[0].serviceId.serviceName}`,
        template: modifiedHtml,
      };

      // Request to starting the mail service
      const mailStatus = await this.emailSender.sendEmail(emailData);

      if (!mailStatus) {
        throw new BadRequestException(
          'Sorry, Confirmation cannot be sent to this email!',
        );
      }
    }

    // Final booking log details
    const newBookingLog: BookingLog = {
      bookingId: id,
      fromStatus: booking.status,
      toStatus: status,
      remarks: `Appointment ${booking.bookingCode} has updated to ${status} status On ${moment(new Date()).format('YYYY-MM-DD')}`,
      createdBy: userId,
    };

    const newData = new this.bookingLogModel(newBookingLog);
    const response = await newData.save();

    return {
      message: 'Booking status updated successfully!',
    };
  }

  bookingDependencyStatusError(status: string, booking_status: any) {
    if (
      status == BookingStatus.CANCEL &&
      [
        BookingStatus.ACTIVE,
        BookingStatus.COMPLETE,
        BookingStatus.RESCHEDULE,
      ].includes(booking_status)
    ) {
      throw new BadRequestException('Appointment cannot be updated!');
    } else if (
      status == BookingStatus.PENDING &&
      [
        BookingStatus.PENDING,
        BookingStatus.CONFIRM,
        BookingStatus.COMPLETE,
        BookingStatus.CANCEL,
        BookingStatus.ACTIVE,
        BookingStatus.RESCHEDULE,
      ].includes(booking_status)
    ) {
      throw new BadRequestException('Appointment cannot be updated!');
    } else if (
      status == BookingStatus.CONFIRM &&
      [
        BookingStatus.CONFIRM,
        BookingStatus.ACTIVE,
        BookingStatus.COMPLETE,
        BookingStatus.CANCEL,
        BookingStatus.RESCHEDULE,
      ].includes(booking_status)
    ) {
      throw new BadRequestException('Appointment cannot be updated!');
    } else if (
      status == BookingStatus.ACTIVE &&
      [
        BookingStatus.ACTIVE,
        BookingStatus.COMPLETE,
        BookingStatus.RESCHEDULE,
        BookingStatus.CANCEL,
        BookingStatus.RESCHEDULE,
      ].includes(booking_status)
    ) {
      throw new BadRequestException('Appointment cannot be updated!');
    } else if (
      status == BookingStatus.ACTIVE &&
      [
        BookingStatus.COMPLETE,
        BookingStatus.RESCHEDULE,
        BookingStatus.CANCEL,
      ].includes(booking_status)
    ) {
      throw new BadRequestException('Appointment cannot be updated!');
    }
  }

  //!--> reschedule Booking DB...............................................................|
  async rescheduleBooking(dto: RescheduleBookingDto, userId: string) {
    const existPrevBooking: any = await this.bookingModel
      .findOne({
        _id: dto.prevBookingId,
        status: {
          $in: [BookingStatus.CONFIRM, BookingStatus.PENDING],
        },
      })
      .populate('customerId');

    if (!existPrevBooking) {
      throw new ConflictException('Cannot Reschedule Booking!');
    }

    const existService = await this.serviceModel.findOne({
      _id: dto.serviceId,
      status: ServiceStatus.ACTIVE,
    });

    if (!existService) {
      throw new ConflictException('Service is not active');
    }

    let serviceUserId = null;
    let staffId = null;

    if (dto.staffId) {
      const existServiceUser = await this.serviceUserModel.findOne({
        serviceId: existService._id.toString(),
        staffId: dto.staffId,
        status: ServiceUserStatus.ACTIVE,
      });

      if (!existServiceUser) {
        throw new ConflictException('Staff not assigned to service');
      }

      serviceUserId = existServiceUser._id.toString();
      staffId = existServiceUser.staffId;
    }

    const existSlot = await this.slotsModel.findOne({
      _id: dto.slotId,
    });

    if (!existSlot) {
      throw new ConflictException('Slot is not available');
    }

    const existBooking = await this.bookingSlotsModel.findOne({
      customerId: dto.customerId,
      bookingDate: moment(dto.bookingDate).format('YYYY-MM-DD'),
      serviceId: existService._id.toString(),
      status: SlotStatus.ACTIVE,
    });

    if (existBooking) {
      throw new ConflictException('Booking already made for another slot!');
    }

    const uniqueCodeObject: UniqueCodeStructure = {
      dataModel: this.bookingModel,
      prefix: 'B-',
      uniqueField: 'bookingCode',
    };

    const uniqueCode =
      await this.uniqueCodeGenetator.create_newUniqueCode(uniqueCodeObject);

    // Final booking details
    const newBooking: Booking = {
      bookingCode: uniqueCode.requestId,
      customerId: dto.customerId,
      bookingDate: moment(dto.bookingDate).format('YYYY-MM-DD'),
      status: BookingStatus.PENDING,
      totalPrice: 0,
      createdBy: userId,
      prevBookingId: existPrevBooking._id.toString(),
      rescheduleBookingId: null,
      invoiceId: null,
      paymentId: null,
    };

    const newData = new this.bookingModel(newBooking);
    const response = await newData.save();

    if (!response) {
      throw new BadRequestException('Cannot create this user');
    }

    // Final booking SLOT details
    const newBookingSlot: BookingSlots = {
      staffId: staffId,
      bookingId: response._id.toString(),
      serviceId: existService._id.toString(),
      customerId: dto.customerId,
      serviceUserId: serviceUserId,
      slotId: existSlot._id.toString(),
      bookingDate: moment(dto.bookingDate).format('YYYY-MM-DD'),
      slotFrom: existSlot.slotFrom,
      slotTo: existSlot.slotTo,
      servicePrice: existService.servicePrice,
      status: SlotStatus.ACTIVE,
    };

    const newSlotData = new this.bookingSlotsModel(newBookingSlot);
    const slotResponse = await newSlotData.save();

    if (!slotResponse) {
      throw new BadRequestException('Cannot create this user');
    }

    const sumTotalPrice = await this.bookingSlotsModel.aggregate([
      {
        $match: {
          bookingId: response._id.toString(),
        },
      },
      {
        $group: {
          _id: null,
          totalPrice: {
            $sum: '$servicePrice',
          },
        },
      },
    ]);

    const changer = await this.bookingModel.updateOne(
      { _id: response._id.toString() },
      { $set: { totalPrice: sumTotalPrice[0].totalPrice } },
    );

    const prevBookingchanger = await this.bookingModel.updateOne(
      { _id: existPrevBooking._id.toString() },
      {
        $set: {
          status: BookingStatus.RESCHEDULE,
          rescheduleBookingId: response._id.toString(),
        },
      },
    );

    const prevBookingSlotchanger = await this.bookingSlotsModel.updateOne(
      { bookingId: existPrevBooking._id.toString() },
      { $set: { status: SlotStatus.DISABLE } },
    );

    // Final booking log details
    const newBookingLog: BookingLog = {
      bookingId: existPrevBooking._id.toString(),
      fromStatus: existPrevBooking.status,
      toStatus: BookingStatus.RESCHEDULE,
      remarks: `Appointment ${existPrevBooking.bookingCode} has updated to ${BookingStatus.RESCHEDULE} status On ${moment(new Date()).format('YYYY-MM-DD')}`,
      createdBy: userId,
    };

    const newLogData = new this.bookingLogModel(newBookingLog);
    const logResponse = await newLogData.save();

    const tempString = await this.emailTemplateService.resheduledBooking(
      existPrevBooking.customerId.name,
      existService.serviceName,
      response.bookingCode,
      newBookingSlot.slotFrom,
      newBookingSlot.slotTo,
      response.bookingDate,
    );

    const $ = cheerio.load(tempString);
    const modifiedHtml = $.html();

    const emailData: EmailStructure = {
      receiver: existPrevBooking.customerId.email,
      heading: `Your Booking Has Been Rescheduled`,
      template: modifiedHtml,
    };

    // Request to starting the mail service
    const mailStatus = await this.emailSender.sendEmail(emailData);

    if (!mailStatus) {
      throw new BadRequestException(
        'Sorry, Confirmation cannot be sent to this email!',
      );
    }

    return {
      message: 'Booking Rescheduled successfully!',
      data: response,
      slot: slotResponse,
    };
  }

  async customerBookings(id: string) {
    const bookingSlots = await this.bookingSlotsModel
      .find({ customerId: id })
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

    return formattedReport.filter((item) => item !== null);
  }

  async staffBookings(id: string) {
    const bookingSlots = await this.bookingSlotsModel
      .find({ staffId: id })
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

    return formattedReport.filter((item) => item !== null);
  }
}
