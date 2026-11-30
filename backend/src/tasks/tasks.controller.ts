import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateTaskDto } from './dto/create-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

@ApiTags('tasks')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Token байхгүй / хүчингүй' })
@Controller('tasks')
export class TasksController {
  constructor(private tasks: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'Жагсаалт: search, filter, sort, pagination (эрхийн хүрээнд)' })
  findAll(@Query() q: QueryTasksDto, @CurrentUser() user: AuthUser) {
    return this.tasks.findAll(q, user);
  }

  // ЖИЧ: 'stats' нь ':id'-ээс ӨМНӨ байх ёстой
  @Get('stats')
  @ApiOperation({ summary: 'Dashboard статистик (USER: өөрийнх, ADMIN: нийт)' })
  @ApiResponse({ status: 200, description: '{ total, todo, inProgress, done, overdue }' })
  stats(@CurrentUser() user: AuthUser) {
    return this.tasks.stats(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Дэлгэрэнгүй' })
  @ApiResponse({ status: 403 })
  @ApiResponse({ status: 404 })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.tasks.findOne(id, user);
  }

  @Post()
  @ApiOperation({ summary: 'Үүсгэх (анхны төлөв TODO, createdBy = JWT)' })
  @ApiResponse({ status: 400, description: 'Validation / хариуцагч бүртгэлгүй' })
  create(@Body() dto: CreateTaskDto, @CurrentUser() user: AuthUser) {
    return this.tasks.create(dto, user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Засварлах (үүсгэгч / ADMIN)' })
  @ApiResponse({ status: 403 })
  @ApiResponse({ status: 404 })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTaskDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.tasks.update(id, dto, user);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Төлөв өөрчлөх (ADMIN / үүсгэгч / хариуцагч)' })
  @ApiResponse({ status: 403 })
  @ApiResponse({ status: 404 })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStatusDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.tasks.updateStatus(id, dto.status, user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Устгах (үүсгэгч / ADMIN)' })
  @ApiResponse({ status: 403 })
  @ApiResponse({ status: 404 })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.tasks.remove(id, user);
  }
}
