import {
  CanActivate,
  ExecutionContext,
  Injectable,
  NotAcceptableException,
} from '@nestjs/common';

@Injectable()
export class RbacRoleGuard implements CanActivate {
  constructor(private userType: string) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.userType) {
      throw new NotAcceptableException('Permissions denied!');
    }

    if (this.userType == 'ALL') {
      return true;
    }

    const hasPermission = user.userType === this.userType;

    if (!hasPermission) {
      throw new NotAcceptableException('Permissions denied!');
    }

    return true;
  }
}
