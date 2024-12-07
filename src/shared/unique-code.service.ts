import { UniqueCodeStructure } from './interfaces/unique-code.structure';

export class UniqueCodeGenerator {
  async create_newUniqueCode(uniqueCodeModel: UniqueCodeStructure) {
    try {
      const currentReq = await uniqueCodeModel.dataModel.aggregate([
        {
          $match: {
            [uniqueCodeModel.uniqueField]: { $regex: /^${prefix}/ }, // Matches documents where 'userId' starts with 'U-'
          },
        },
        {
          $group: {
            _id: null,
            maxNum: { $max: '$number' },
          },
        },
      ]);

      const newRequestNumber = currentReq[0].maxNum + 1;
      return await this.generate_NewId(
        newRequestNumber,
        uniqueCodeModel.prefix,
      );
    } catch (error) {
      const newRequestNumber = 1;
      return await this.generate_NewId(
        newRequestNumber,
        uniqueCodeModel.prefix,
      );
    }
  }

  async generate_NewId(reqNumber: number, prefixStr: string) {
    let str_reqNumber = reqNumber.toString();

    if (str_reqNumber.length >= 7) {
      return {
        requestNumber: reqNumber,
        requestId: prefixStr + str_reqNumber,
      };
    } else {
      let zeroCount = 7 - str_reqNumber.length;
      let setRequestId = '0'.repeat(zeroCount) + str_reqNumber;

      return {
        requestNumber: reqNumber,
        requestId: prefixStr + setRequestId,
      };
    }
  }
}
