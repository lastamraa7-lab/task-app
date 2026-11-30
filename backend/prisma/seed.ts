import { PrismaClient, Priority, TaskStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();
const DAY = 24 * 60 * 60 * 1000;
const inDays = (n: number) => new Date(Date.now() + n * DAY);

async function upsertUser(name: string, email: string, password: string, role: 'ADMIN' | 'USER') {
  const passwordHash = await bcrypt.hash(password, 10);
  return prisma.user.upsert({
    where: { email },
    update: { name, role, passwordHash },
    create: { name, email, role, passwordHash },
  });
}

async function main() {
  const admin = await upsertUser('Admin', 'admin@example.com', 'Admin123!', 'ADMIN');
  const user1 = await upsertUser('User 1', 'user1@example.com', 'UserPass123!', 'USER');
  const user2 = await upsertUser('User 2', 'user2@example.com', 'UserPass123!', 'USER');

  // Seed-ийг дахин ажиллуулахад task-ууд давхардахгүй
  await prisma.task.deleteMany();

  const T = TaskStatus;
  const P = Priority;
  await prisma.task.createMany({
    data: [
      { title: 'Login page хөгжүүлэх', description: 'Нэвтрэх хуудасны UI ба validation', status: T.TODO, priority: P.HIGH, dueDate: inDays(5), assignedTo: user1.id, createdBy: admin.id },
      { title: 'REST API холбох', description: 'Frontend-ийг backend-тэй Axios-оор холбох', status: T.IN_PROGRESS, priority: P.MEDIUM, dueDate: inDays(3), assignedTo: user2.id, createdBy: admin.id },
      { title: 'Database schema', description: 'MySQL хүснэгт, холбоос, migration', status: T.DONE, priority: P.LOW, dueDate: inDays(-4), assignedTo: user1.id, createdBy: admin.id },
      { title: 'JWT guard бичих', description: 'Access token шалгах guard', status: T.IN_PROGRESS, priority: P.HIGH, dueDate: inDays(-2), assignedTo: user2.id, createdBy: user1.id },
      { title: 'Swagger documentation', description: 'Endpoint бүрийн тайлбар', status: T.TODO, priority: P.MEDIUM, dueDate: inDays(7), assignedTo: user1.id, createdBy: user2.id },
      { title: 'Dashboard статистик', description: 'Төлөв тус бүрийн тоо', status: T.TODO, priority: P.HIGH, dueDate: inDays(-1), assignedTo: user2.id, createdBy: admin.id },
      { title: 'README бичих', description: 'Суулгах, ажиллуулах заавар', status: T.DONE, priority: P.LOW, dueDate: inDays(-6), assignedTo: user2.id, createdBy: user2.id },
      { title: 'Unit тест', description: null, status: T.IN_PROGRESS, priority: P.LOW, dueDate: inDays(10), assignedTo: null, createdBy: user1.id },
      { title: 'Хэрэглэгчийн эрх шалгах', description: 'ADMIN / USER эрхийн тест', status: T.TODO, priority: P.MEDIUM, dueDate: inDays(2), assignedTo: user1.id, createdBy: admin.id },
      { title: 'Demo бэлтгэх', description: 'Хүлээлгэн өгөх demo', status: T.DONE, priority: P.HIGH, dueDate: inDays(-8), assignedTo: user1.id, createdBy: admin.id },
    ],
  });

  console.log('Seed дууслаа: 1 ADMIN, 2 USER, 10 task');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
