import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const PaginationFilter = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();

    const page = +request.query.page || 1;
    const pageSize = +request.query.pageSize || 10;

    const paginationData = {
      page,
      limit: pageSize,
      offset: (page - 1) * pageSize,
    };

    return { paginationData };
  },
);
