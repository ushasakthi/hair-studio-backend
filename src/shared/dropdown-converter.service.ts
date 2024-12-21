import { DropdownStructure } from './interfaces/dropdown.structure';

export class DropdownConverterService {
  async reStructure(data: any[], objectDefinition: DropdownStructure) {
    if (data.length === 0) {
      return [];
    }

    const modifiedStructure = data.map((item) => {
      let code = objectDefinition.code
        ? ` - (${item[objectDefinition.code]})`
        : '';

      return {
        _id: item[objectDefinition._id],
        name: item[objectDefinition.name] + code,
      };
    });

    return await modifiedStructure;
  }

  async reStructureReverted(data: any[], objectDefinition: DropdownStructure) {
    const modifiedStructure = data.map((item) => ({
      _id: item[objectDefinition._id],
      name: item[objectDefinition._id] + ` - (${item[objectDefinition.code]})`,
    }));

    return await modifiedStructure;
  }
}
