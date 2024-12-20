import {
  CanActivate,
  ExecutionContext,
  Injectable,
  NotAcceptableException,
} from '@nestjs/common';

@Injectable()
export class RbacRoleGuard implements CanActivate {
  constructor(private allowedUserTypes: any[]) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.userType) {
      throw new NotAcceptableException('Permissions denied!');
    }

    const hasPermission = this.allowedUserTypes.includes(user.userType);

    if (!hasPermission) {
      throw new NotAcceptableException('Permissions denied!');
    }

    return true;
  }
}
