import { PaginationStructure } from './interfaces/filter.structure';

export class PaginationService {
  async render(pagingModel: PaginationStructure) {
    const total = await pagingModel.model.countDocuments(pagingModel.query);

    return {
      data: pagingModel.data,
      dataCount: total,
      pageCount: Math.ceil(total / pagingModel.dataLimit),
      currentPage: pagingModel.currentPage,
    };
  }
}
