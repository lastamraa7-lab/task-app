import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { AuthUser } from '../auth/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

const publicUser = { id: true, name: true, email: true, role: true, createdAt: true, updatedAt: true } as const;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({ select: publicUser, orderBy: { id: 'asc' } });
  }

  assignees() {
    return this.prisma.user.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number, current: AuthUser) {
    if (current.role !== 'ADMIN' && current.id !== id) {
      throw new ForbiddenException('Зөвхөн ADMIN эсвэл өөрийн мэдээллийг харна');
    }
    const user = await this.prisma.user.findUnique({ where: { id }, select: publicUser });
    if (!user) throw new NotFoundException('Хэрэглэгч олдсонгүй');
    return user;
  }

  async updateRole(id: number, role: Role, current: AuthUser) {
    if (id === current.id && role !== 'ADMIN') {
      throw new BadRequestException('Өөрийн ADMIN эрхийг хасах боломжгүй');
    }
    const exists = await this.prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!exists) throw new NotFoundException('Хэрэглэгч олдсонгүй');
    return this.prisma.user.update({ where: { id }, data: { role }, select: publicUser });
  }
}
