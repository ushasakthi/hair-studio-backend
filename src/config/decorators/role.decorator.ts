import { UseGuards } from '@nestjs/common';
import { RbacRoleGuard } from '../guards/rbac-role.guard';

export const Access = (allowedUserTypes: any[]) => {
  return UseGuards(new RbacRoleGuard(allowedUserTypes));
};
