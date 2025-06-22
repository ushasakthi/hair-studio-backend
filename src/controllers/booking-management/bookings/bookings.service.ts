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

    private readonly dropdownConverterService: DropdownConverterService,
    private readonly uniqueCodeGenetator: UniqueCodeGenerator,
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

    // Now build the final array
    const availableSlots = allSlots.map((slot) => ({
      id: slot._id.toString(),
      slotFrom: slot.slotFrom,
      slotTo: slot.slotTo,
      status:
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
    };

    const newData = new this.bookingModel(newBooking);
    const response = await newData.save();

    if (!response) {
      throw new BadRequestException('Cannot create this user');
    }

    // Final booking SLOT details
    const newBookingSlot: BookingSlots = {
      staffId: staffId,
      serviceId: existService._id.toString(),
      bookingId: response._id.toString(),
      serviceUserId: serviceUserId,
      slotId: existSlot._id.toString(),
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

    return {
      message: 'Booking created successfully!',
      data: response,
      slot: slotResponse,
    };
  }
}
