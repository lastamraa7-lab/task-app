import { Body, Controller, Get, Param, ParseIntPipe, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UpdateRoleDto } from './dto/update-role.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Roles('ADMIN')
  @Get()
  @ApiOperation({ summary: 'Бүх хэрэглэгч (ADMIN)' })
  @ApiResponse({ status: 401 })
  @ApiResponse({ status: 403, description: 'ADMIN биш' })
  findAll() {
    return this.users.findAll();
  }

  // ЖИЧ: ':id'-ээс ӨМНӨ байх ёстой
  @Get('assignees')
  @ApiOperation({ summary: 'Хариуцагч сонгох жагсаалт (зөвхөн id, name)' })
  assignees() {
    return this.users.assignees();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Хэрэглэгчийн мэдээлэл (ADMIN эсвэл өөрөө)' })
  @ApiResponse({ status: 403 })
  @ApiResponse({ status: 404 })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.users.findOne(id, user);
  }

  @Roles('ADMIN')
  @Patch(':id/role')
  @ApiOperation({ summary: 'Эрх өөрчлөх (ADMIN)' })
  @ApiResponse({ status: 400 })
  @ApiResponse({ status: 403 })
  @ApiResponse({ status: 404 })
  updateRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoleDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.users.updateRole(id, dto.role, user);
  }
}
