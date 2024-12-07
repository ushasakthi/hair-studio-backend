import { UseGuards } from '@nestjs/common';
import { RbacRoleGuard } from '../guards/rbac-role.guard';

export const Access = (userType: string) => {
  return UseGuards(new RbacRoleGuard(userType));
};
