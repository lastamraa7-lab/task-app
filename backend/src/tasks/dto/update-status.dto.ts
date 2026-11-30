import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateStatusDto {
  @ApiProperty({ enum: TaskStatus, example: 'IN_PROGRESS' })
  @IsEnum(TaskStatus, { message: 'status нь TODO, IN_PROGRESS, DONE байна' })
  status: TaskStatus;
}
