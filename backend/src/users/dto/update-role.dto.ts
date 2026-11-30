import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateRoleDto {
  @ApiProperty({ enum: Role, example: 'ADMIN' })
  @IsEnum(Role, { message: 'role нь ADMIN эсвэл USER байна' })
  role: Role;
}
