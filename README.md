# Task Management System

ReactJS (Vite) + NestJS + MySQL (Prisma) + JWT.

```
task-app/
├── backend/    NestJS REST API, Prisma, JWT, Swagger
└── frontend/   React + Vite + React Router + Axios + Tailwind
```

## Шаардлага
- Node.js 20+
- MySQL 8+ (суулгасан, ажиллаж байх)
- Git

## 1. Backend суулгах

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
```

`.env` файлд өөрийн MySQL нууц үг, JWT_SECRET-ээ бичнэ.

MySQL дээр database үүсгэнэ:
```sql
CREATE DATABASE task_db CHARACTER SET utf8mb4;
```

Migration ба seed:
```bash
npx prisma migrate dev --name init   # хүснэгтүүд + prisma/migrations/ үүснэ
npx prisma db seed                   # 1 ADMIN, 2 USER, 10 task
npm run start:dev
```

- API: http://localhost:3000
- Swagger: http://localhost:3000/api

> Эхний удаа `migrate dev` ажиллуулсны дараа үүссэн `prisma/migrations/` хавтсыг GitHub-д заавал оруулна.
> Сервер дээр: `npx prisma migrate deploy`.

## 2. Frontend суулгах

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
http://localhost:5173

## Туршилтын эрхүүд (seed)

| Эрх | Email | Нууц үг |
|---|---|---|
| ADMIN | admin@example.com | Admin123! |
| USER | user1@example.com | UserPass123! |
| USER | user2@example.com | UserPass123! |

## REST API

| Method | Endpoint | Эрх |
|---|---|---|
| POST | /auth/register | Public |
| POST | /auth/login | Public (минутанд 5 удаа) |
| GET | /auth/me | Нэвтэрсэн |
| GET | /users | ADMIN |
| GET | /users/assignees | Нэвтэрсэн (id, name) |
| GET | /users/:id | ADMIN / өөрөө |
| PATCH | /users/:id/role | ADMIN |
| GET | /tasks | `search, status, priority, assignedTo, sortBy, order, page, limit` |
| GET | /tasks/stats | USER: өөрийнх, ADMIN: нийт |
| GET | /tasks/:id | ADMIN / үүсгэгч / хариуцагч |
| POST | /tasks | Нэвтэрсэн (createdBy = JWT) |
| PATCH | /tasks/:id | ADMIN / үүсгэгч |
| PATCH | /tasks/:id/status | ADMIN / үүсгэгч / хариуцагч |
| DELETE | /tasks/:id | ADMIN / үүсгэгч |

Алдааны код: 400 (validation), 401 (token), 403 (эрх), 404 (олдсонгүй), 409 (email давхцсан), 429 (rate limit).

## Аюулгүй байдал
- bcrypt hash, `password_hash` response-д буцахгүй
- JWT (1 цаг), signature + expiration шалгана; `JWT_SECRET`, DB мэдээлэл `.env`-д (git-д орохгүй)
- Глобал JWT guard + role guard + resource-level эрхийн шалгалт (tasks.service.ts: `canView`, `canEdit`)
- DTO validation (class-validator), Prisma (parameterized query), CORS, login rate limiting
- Production-д HTTPS ашиглах; token-г HttpOnly + Secure + SameSite cookie-д хадгалах нь илүү найдвартай

## API тест
`backend/api-tests.http` файлыг VS Code-ийн **REST Client** extension-оор ажиллуулна.

## Хүлээн авах шалгуур
1. Register + давхардсан email → 409
2. Login JWT, token-гүй хүсэлт → 401
3. ADMIN / USER эрхийн шалгалт (403)
4. MySQL дээр CRUD
5. Төлөв, search, filter, pagination
6. Dashboard бодит статистик
7. Backend restart / browser refresh-ийн дараа өгөгдөл хэвээр
8. Validation, error handling
