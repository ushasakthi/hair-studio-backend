import { BadRequestException, Injectable } from '@nestjs/common';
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

@Injectable()
export class InvoiceService {
  constructor(
    @InjectModel(Invoice.name)
    private readonly invoiceModel: Model<InvoiceDocument>,

    @InjectModel(InvoiceItems.name)
    private readonly invoiceItemsModel: Model<InvoiceItemsDocument>,

    private readonly dropdownConverterService: DropdownConverterService,
    private readonly uniqueCodeGenetator: UniqueCodeGenerator,
  ) {}

  //!--> add new service to DB...............................................................|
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
}
