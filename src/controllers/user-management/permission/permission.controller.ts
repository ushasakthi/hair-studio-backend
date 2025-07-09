import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { PermissionService } from './permission.service';

@Controller('permission')
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  //!--> Get user permissions..............................|
  @Get('all')
  async getPermissions() {
    return await this.permissionService.getPermissions();
  }

  @Get('permissions/:id')
  async selectedRolePermissions(@Param('id') id: string) {
    return await this.permissionService.getSelectedRolePermissions(id);
  }

  //!--> Manage permissions enable or disable...........................................................|
  @Put('manage/:id')
  async ManagePermissions(@Param('id') id: string, @Body() dto: any) {
    return await this.permissionService.updatePermissions(id, dto.permissions);
  }
}
