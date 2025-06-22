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

      let suffix = objectDefinition.suffix
        ? ` ${objectDefinition.seperator} ${item[objectDefinition.suffix]}`
        : '';

      let optionStatus = objectDefinition.status
        ? item[objectDefinition.status]
        : false;

      return {
        _id: getNestedValue(item, objectDefinition.id),
        name: getNestedValue(item, objectDefinition.name) + suffix + code,
        disabled: optionStatus,
      };
    });

    return await modifiedStructure;
  }

  async reStructureReverted(data: any[], objectDefinition: DropdownStructure) {
    const modifiedStructure = data.map((item) => ({
      _id: item[objectDefinition.id],
      name: item[objectDefinition.id] + ` - (${item[objectDefinition.code]})`,
    }));

    return await modifiedStructure;
  }
}

function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((acc, part) => acc?.[part], obj);
}
