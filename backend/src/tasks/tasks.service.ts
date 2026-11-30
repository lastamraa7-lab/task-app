import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Task, TaskStatus } from '@prisma/client';
import { AuthUser } from '../auth/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

const include = {
  assignee: { select: { id: true, name: true } },
  creator: { select: { id: true, name: true } },
} satisfies Prisma.TaskInclude;

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  // ---- Эрхийн дүрмүүд (Word, 4-р бүлэг) ----
  /** Харах болон төлөв өөрчлөх: ADMIN, үүсгэгч, хариуцагч */
  private canView(u: AuthUser, t: Pick<Task, 'createdBy' | 'assignedTo'>) {
    return u.role === 'ADMIN' || t.createdBy === u.id || t.assignedTo === u.id;
  }
  /** Засах, устгах: ADMIN эсвэл үүсгэгч */
  private canEdit(u: AuthUser, t: Pick<Task, 'createdBy'>) {
    return u.role === 'ADMIN' || t.createdBy === u.id;
  }
  /** Хэрэглэгчийн харах хүрээ */
  private scope(u: AuthUser): Prisma.TaskWhereInput {
    return u.role === 'ADMIN' ? {} : { OR: [{ createdBy: u.id }, { assignedTo: u.id }] };
  }
  /** Frontend-д товч харуулах эсэхийг мэдэгдэх */
  private withPermissions<T extends Task>(u: AuthUser, t: T) {
    return { ...t, canEdit: this.canEdit(u, t), canChangeStatus: this.canView(u, t) };
  }

  private async getOrThrow(id: number) {
    const task = await this.prisma.task.findUnique({ where: { id }, include });
    if (!task) throw new NotFoundException('Даалгавар олдсонгүй');
    return task;
  }

  private async assertAssigneeExists(id: number) {
    const u = await this.prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!u) throw new BadRequestException('Хариуцагч бүртгэлгүй байна');
  }

  // ---- Үйлдлүүд ----
  async create(dto: CreateTaskDto, user: AuthUser) {
    if (dto.assignedTo != null) await this.assertAssigneeExists(dto.assignedTo);
    const task = await this.prisma.task.create({
      data: {
        title: dto.title.trim(),
        description: dto.description,
        priority: dto.priority,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        assignedTo: dto.assignedTo,
        createdBy: user.id, // JWT-ээс; body-оос хэзээ ч авахгүй
        // status: DB default TODO
      },
      include,
    });
    return this.withPermissions(user, task);
  }

  async findAll(q: QueryTasksDto, user: AuthUser) {
    const filters: Prisma.TaskWhereInput = {
      ...(q.search ? { title: { contains: q.search } } : {}),
      ...(q.status ? { status: q.status } : {}),
      ...(q.priority ? { priority: q.priority } : {}),
      ...(q.assignedTo ? { assignedTo: q.assignedTo } : {}),
    };
    const where: Prisma.TaskWhereInput = { AND: [this.scope(user), filters] };
    const page = q.page ?? 1;
    const limit = q.limit ?? 10;

    const [total, items] = await this.prisma.$transaction([
      this.prisma.task.count({ where }),
      this.prisma.task.findMany({
        where,
        include,
        orderBy: [
          { [q.sortBy ?? 'createdAt']: q.order ?? 'desc' } as Prisma.TaskOrderByWithRelationInput,
          { id: 'desc' },
        ],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      items: items.map((t) => this.withPermissions(user, t)),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async stats(user: AuthUser) {
    const scope = this.scope(user);
    const count = (extra: Prisma.TaskWhereInput = {}) =>
      this.prisma.task.count({ where: { AND: [scope, extra] } });

    const [total, todo, inProgress, done, overdue] = await Promise.all([
      count(),
      count({ status: 'TODO' }),
      count({ status: 'IN_PROGRESS' }),
      count({ status: 'DONE' }),
      count({ dueDate: { lt: new Date() }, status: { not: 'DONE' } }),
    ]);
    return { total, todo, inProgress, done, overdue };
  }

  async findOne(id: number, user: AuthUser) {
    const task = await this.getOrThrow(id);
    if (!this.canView(user, task)) throw new ForbiddenException('Энэ даалгаварт хандах эрхгүй');
    return this.withPermissions(user, task);
  }

  async update(id: number, dto: UpdateTaskDto, user: AuthUser) {
    const task = await this.getOrThrow(id);
    if (!this.canEdit(user, task)) {
      throw new ForbiddenException('Зөвхөн үүсгэгч эсвэл ADMIN засна');
    }
    if (dto.assignedTo != null) await this.assertAssigneeExists(dto.assignedTo);

    const data: Prisma.TaskUncheckedUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.priority !== undefined) data.priority = dto.priority;
    if (dto.dueDate !== undefined) data.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    if (dto.assignedTo !== undefined) data.assignedTo = dto.assignedTo;

    const updated = await this.prisma.task.update({ where: { id }, data, include });
    return this.withPermissions(user, updated);
  }

  async updateStatus(id: number, status: TaskStatus, user: AuthUser) {
    const task = await this.getOrThrow(id);
    if (!this.canView(user, task)) throw new ForbiddenException('Энэ даалгаварт хандах эрхгүй');
    const updated = await this.prisma.task.update({ where: { id }, data: { status }, include });
    return this.withPermissions(user, updated);
  }

  async remove(id: number, user: AuthUser) {
    const task = await this.getOrThrow(id);
    if (!this.canEdit(user, task)) {
      throw new ForbiddenException('Зөвхөн үүсгэгч эсвэл ADMIN устгана');
    }
    await this.prisma.task.delete({ where: { id } });
    return { message: 'Даалгавар устгагдлаа' };
  }
}
