import { DropdownStructure } from './interfaces/dropdown.structure';

export class DropdownConverterService {
  async reStructure(data: any[], objectDefinition: DropdownStructure) {
    if (data.length === 0) {
      return [];
    }

    const modifiedStructure = data.map((item) => ({
      _id: item[objectDefinition._id],
      name: item[objectDefinition.name] + ` - (${item[objectDefinition._id]})`,
    }));

    return await modifiedStructure;
  }

  async reStructureReverted(data: any[], objectDefinition: DropdownStructure) {
    const modifiedStructure = data.map((item) => ({
      _id: item[objectDefinition._id],
      name: item[objectDefinition._id] + ` - (${item[objectDefinition.name]})`,
    }));

    return await modifiedStructure;
  }
}
